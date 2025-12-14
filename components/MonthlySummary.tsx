'use client'

import { WorkData, WorkEntry } from '@/types/workData'
import { format } from 'date-fns'
import { ChevronDownIcon, ChevronUpIcon, PencilIcon } from '@heroicons/react/24/outline'

interface MonthlySummaryProps {
  monthData: WorkData
  onEditEntry: (monthId: string, entryId: string) => void
  isExpanded: boolean
  onToggleExpand: () => void
}

export default function MonthlySummary({ 
  monthData, 
  onEditEntry, 
  isExpanded, 
  onToggleExpand 
}: MonthlySummaryProps) {
  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-4">
        <div className="text-center">
          <p className="text-sm text-gray-500">Total Hours</p>
          <p className="text-lg font-semibold text-gray-900">{monthData.totalHours.toFixed(1)}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-500">Regular Hours</p>
          <p className="text-lg font-semibold text-gray-900">{monthData.regularHours.toFixed(1)}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-500">Overtime</p>
          <p className="text-lg font-semibold text-orange-600">{monthData.overtimeHours.toFixed(1)}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-500">Entries</p>
          <p className="text-lg font-semibold text-gray-900">{monthData.entries.length}</p>
        </div>
      </div>

      <button
        onClick={onToggleExpand}
        className="flex items-center text-primary-600 hover:text-primary-700 font-medium"
      >
        {isExpanded ? (
          <>
            <ChevronUpIcon className="h-4 w-4 mr-1" />
            Hide Details
          </>
        ) : (
          <>
            <ChevronDownIcon className="h-4 w-4 mr-1" />
            Show Details
          </>
        )}
      </button>

      {isExpanded && (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hours Worked
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Regular Hours
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Overtime
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Notes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {monthData.entries.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {format(new Date(entry.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {entry.hoursWorked.toFixed(1)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {entry.regularHours.toFixed(1)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-orange-600">
                    {entry.overtimeHours.toFixed(1)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {entry.notes || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => onEditEntry(monthData.id, entry.id)}
                      className="text-primary-600 hover:text-primary-900"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}