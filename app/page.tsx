'use client'

import { useState } from 'react'
import FileUpload from '../components/FileUpload'
import Dashboard from '../components/Dashboard'
import { WorkData } from '../types/workData'

export default function Home() {
  const [workData, setWorkData] = useState<WorkData[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleDataProcessed = (data: WorkData[]) => {
    setWorkData(data)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            ExtraHour Tracker
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Automatically calculate your overtime hours with AI-powered OCR processing
          </p>
        </div>

        {workData.length === 0 ? (
          <div className="max-w-2xl mx-auto">
            <FileUpload 
              onDataProcessed={handleDataProcessed}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </div>
        ) : (
          <Dashboard 
            workData={workData}
            setWorkData={setWorkData}
          />
        )}
      </div>
    </main>
  )
}