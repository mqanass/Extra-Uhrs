'use client'

import { useState, useEffect } from 'react'
import { Dialog } from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'

interface EditHoursModalProps {
  isOpen: boolean
  onClose: () => void
  entry: any
  onSave: (entry: any) => void
}

export default function EditHoursModal({ isOpen, onClose, entry, onSave }: EditHoursModalProps) {
  const [formData, setFormData] = useState({
    date: '',
    hoursWorked: 0,
    regularHours: 8,
    overtimeHours: 0,
    notes: ''
  })

  useEffect(() => {
    if (entry) {
      setFormData({
        date: entry.date || '',
        hoursWorked: entry.hoursWorked || 0,
        regularHours: entry.regularHours || 8,
        overtimeHours: entry.overtimeHours || 0,
        notes: entry.notes || ''
      })
    }
  }, [entry])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Calculate overtime if not manually set
    let overtime = formData.overtimeHours
    if (formData.hoursWorked > formData.regularHours && formData.overtimeHours === 0) {
      overtime = formData.hoursWorked - formData.regularHours
    }
    
    onSave({
      ...entry,
      ...formData,
      overtimeHours: overtime
    })
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Auto-calculate overtime when hours worked changes
    if (field === 'hoursWorked' || field === 'regularHours') {
      const hoursWorked = field === 'hoursWorked' ? Number(value) : formData.hoursWorked
      const regularHours = field === 'regularHours' ? Number(value) : formData.regularHours
      
      if (hoursWorked > regularHours) {
        setFormData(prev => ({
          ...prev,
          overtimeHours: hoursWorked - regularHours
        }))
      } else {
        setFormData(prev => ({
          ...prev,
          overtimeHours: 0
        }))
      }
    }
  }

  if (!entry) return null

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="mx-auto max-w-md w-full bg-white rounded-lg shadow-xl">
          <div className="flex items-center justify-between p-6 border-b">
            <Dialog.Title className="text-lg font-semibold text-gray-900">
              {entry.id === 'new' ? 'Add New Entry' : 'Edit Hours Entry'}
            </Dialog.Title>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hours Worked
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="24"
                value={formData.hoursWorked}
                onChange={(e) => handleInputChange('hoursWorked', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Regular Hours
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="24"
                value={formData.regularHours}
                onChange={(e) => handleInputChange('regularHours', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Overtime Hours
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="24"
                value={formData.overtimeHours}
                onChange={(e) => handleInputChange('overtimeHours', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Add any notes about this entry..."
              />
            </div>
            
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md transition-colors"
              >
                {entry.id === 'new' ? 'Add Entry' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  )
}