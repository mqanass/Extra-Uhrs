'use client'

import { WorkData } from '@/types/workData'
import { useState, useEffect } from 'react'
import { SparklesIcon, ClockIcon, CalendarIcon } from '@heroicons/react/24/outline'

interface AISummaryProps {
  workData: WorkData[]
}

export default function AISummary({ workData }: AISummaryProps) {
  const [summary, setSummary] = useState<string>('')
  const [recommendations, setRecommendations] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    generateSummary()
  }, [workData])

  const generateSummary = async () => {
    setIsLoading(true)
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const totalHours = workData.reduce((sum, month) => sum + month.totalHours, 0)
    const totalOvertime = workData.reduce((sum, month) => sum + month.overtimeHours, 0)
    const avgHoursPerMonth = totalHours / workData.length
    const avgOvertimePerMonth = totalOvertime / workData.length

    // Generate AI-like summary
    const summaryText = `Based on your timesheet data over the last ${workData.length} months, you've worked a total of ${totalHours.toFixed(1)} hours, with ${totalOvertime.toFixed(1)} hours of overtime. This averages ${avgHoursPerMonth.toFixed(1)} hours per month, including ${avgOvertimePerMonth.toFixed(1)} hours of overtime monthly.`
    
    setSummary(summaryText)

    // Generate recommendations
    const recs = []
    
    if (avgOvertimePerMonth > 20) {
      recs.push("You're working significant overtime. Consider discussing workload balance with your manager.")
    } else if (avgOvertimePerMonth > 10) {
      recs.push("Moderate overtime detected. Plan regular breaks to avoid burnout.")
    } else {
      recs.push("Your overtime levels look reasonable. Keep maintaining work-life balance.")
    }

    if (totalOvertime > 40) {
      recs.push(`With ${totalOvertime.toFixed(1)} total overtime hours, you may be eligible for compensatory time off.`)
    }

    const highestMonth = workData.reduce((prev, current) => 
      prev.overtimeHours > current.overtimeHours ? prev : current
    )
    recs.push(`${highestMonth.month} had your highest overtime (${highestMonth.overtimeHours.toFixed(1)} hours). Consider what made that month particularly busy.`)

    setRecommendations(recs)
    setIsLoading(false)
  }

  return (
    <div className="card">
      <div className="flex items-center mb-4">
        <SparklesIcon className="h-6 w-6 text-purple-600 mr-2" />
        <h2 className="text-2xl font-bold text-gray-900">AI Insights & Recommendations</h2>
      </div>

      {isLoading ? (
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-gray-800">{summary}</p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <CalendarIcon className="h-5 w-5 mr-2" />
              Recommendations
            </h3>
            <ul className="space-y-2">
              {recommendations.map((rec, index) => (
                <li key={index} className="flex items-start">
                  <ClockIcon className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}