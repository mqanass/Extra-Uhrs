'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { CloudArrowUpIcon, DocumentTextIcon } from '@heroicons/react/24/outline'
import axios from 'axios'
import toast from 'react-hot-toast'
import { WorkData } from '../types/workData'

interface FileUploadProps {
  onDataProcessed: (data: WorkData[]) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export default function FileUpload({ onDataProcessed, isLoading, setIsLoading }: FileUploadProps) {
  const [files, setFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const validFiles = acceptedFiles.filter(file => 
      file.type === 'image/png' || 
      file.type === 'image/jpeg' || 
      file.type === 'image/jpg' ||
      file.type === 'application/pdf'
    )
    
    if (validFiles.length !== acceptedFiles.length) {
      toast.error('Please upload only PNG, JPEG, or PDF files')
    }
    
    setFiles(validFiles)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'application/pdf': ['.pdf']
    },
    maxFiles: 10,
    disabled: isLoading
  })

  const processFiles = async () => {
    if (files.length === 0) {
      toast.error('Please select files to upload')
      return
    }

    setIsLoading(true)
    const formData = new FormData()
    
    files.forEach(file => {
      formData.append('files', file)
    })

    try {
      const response = await axios.post('http://localhost:3001/api/process-files', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = progressEvent.total 
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : 0
          setUploadProgress(progress)
        }
      })

      if (response.data.success) {
        toast.success('Files processed successfully!')
        onDataProcessed(response.data.data)
      } else {
        toast.error('Failed to process files')
      }
    } catch (error) {
      console.error('Error processing files:', error)
      toast.error('Error processing files. Please try again.')
    } finally {
      setIsLoading(false)
      setUploadProgress(0)
    }
  }

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Upload Your Timesheets</h2>
      
      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input {...getInputProps()} />
        <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-lg font-medium text-gray-900 mb-2">
          {isDragActive ? 'Drop files here' : 'Drag & drop your timesheets here'}
        </p>
        <p className="text-sm text-gray-500">
          or click to browse. Supports PNG, JPEG, and PDF files (max 10 files)
        </p>
      </div>

      {files.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Selected Files:</h3>
          <div className="space-y-2 mb-6">
            {files.map((file, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                <div className="flex items-center">
                  <DocumentTextIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-sm font-medium text-gray-900">{file.name}</span>
                  <span className="text-xs text-gray-500 ml-2">
                    ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {isLoading && uploadProgress > 0 && (
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Processing files...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          <button
            onClick={processFiles}
            disabled={isLoading}
            className="btn-primary w-full"
          >
            {isLoading ? 'Processing...' : 'Process Files'}
          </button>
        </div>
      )}
    </div>
  )
}