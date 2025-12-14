'use client'

import { useState } from 'react'
import { WorkData } from '@/types/workData'
import MonthlySummary from './MonthlySummary'
import HoursChart from './HoursChart'
import AISummary from './AISummary'
import ExportButtons from './ExportButtons'
import EditHoursModal from './EditHoursModal'
import { PlusIcon } from '@heroicons/react/24/outline'

interface DashboardProps {
  workData: WorkData[]
  setWorkData: (data: WorkData[]) => void
}

export default function Dashboard({ workData, setWorkData }: DashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<any>(null)

  const totalHours = workData.reduce((sum, month) => sum + month.totalHours, 0)
  const totalRegularHours = workData.reduce((sum, month) => sum + month.regularHours, 0)
  const totalOvertime = workData.reduce((sum, month) => sum + month.overtimeHours, 0)

  const handleEditEntry = (monthId: string, entryId: string) => {
    const month = workData.find(m => m.id === monthId)
    const entry = month?.entries.find(e => e.id === entryId)
    if (entry) {
      setEditingEntry({ ...entry, monthId })
      setIsEditModalOpen(true)
    }
  }

  const handleAddEntry = (monthId: string) => {
    setEditingEntry({
      id: 'new',
      monthId,
      date: new Date().toISOString().split('T')[0],
      hoursWorked: 0,
      regularHours: 8,
      overtimeHours: 0,
      notes: ''
    })
    setIsEditModalOpen(true)
  }

  const handleSaveEntry = (updatedEntry: any) => {
    const updatedData = workData.map(month => {
      if (month.id === updatedEntry.monthId) {
        let newEntries
        if (updatedEntry.id === 'new') {
          newEntries = [...month.entries, {
            ...updatedEntry,
            id: Date.now().toString()
          }]
        } else {
          newEntries = month.entries.map(entry => 
            entry.id === updatedEntry.id ? updatedEntry : entry
          )
        }
        
        const newTotalHours = newEntries.reduce((sum, entry) => sum + entry.hoursWorked, 0)
        const newRegularHours = newEntries.reduce((sum, entry) => sum + entry.regularHours, 0)
        const newOvertimeHours = newEntries.reduce((sum, entry) => sum + entry.overtimeHours, 0)
        
        return {
          ...month,
          entries: newEntries,
          totalHours: newTotalHours,
          regularHours: newRegularHours,
          overtimeHours: newOvertimeHours
        }
      }
      return month
    })
    
    setWorkData(updatedData)
    setIsEditModalOpen(false)
    setEditingEntry(null)
  }

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <h3 className="text-lg font-medium mb-2">Total Hours Worked</h3>
          <p className="text-3xl font-bold">{totalHours.toFixed(1)}</p>
        </div>
        <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white">
          <h3 className="text-lg font-medium mb-2">Regular Hours</h3>
          <p className="text-3xl font-bold">{totalRegularHours.toFixed(1)}</p>
        </div>
        <div className="card bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <h3 className="text-lg font-medium mb-2">Overtime Hours</h3>
          <p className="text-3xl font-bold">{totalOvertime.toFixed(1)}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Hours Overview</h2>
        <HoursChart data={workData} />
      </div>

      {/* AI Summary */}
      <AISummary workData={workData} />

      {/* Export Buttons */}
      <ExportButtons workData={workData} />

      {/* Monthly Details */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Monthly Breakdown</h2>
        {workData.map((month) => (
          <div key={month.id} className="card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900">
                {month.month} {month.year}
              </h3>
              <button
                onClick={() => handleAddEntry(month.id)}
                className="btn-primary flex items-center"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Entry
              </button>
            </div>
            <MonthlySummary 
              monthData={month}
              onEditEntry={handleEditEntry}
              isExpanded={selectedMonth === month.id}
              onToggleExpand={() => setSelectedMonth(selectedMonth === month.id ? null : month.id)}
            />
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      <EditHoursModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setEditingEntry(null)
        }}
        entry={editingEntry}
        onSave={handleSaveEntry}
      />
    </div>
  )
}