'use client'

import { WorkData } from '@/types/workData'
import { useState } from 'react'
import jsPDF from 'jspdf'
import Papa from 'papaparse'
import { ArrowDownTrayIcon, DocumentTextIcon, TableCellsIcon } from '@heroicons/react/24/outline'

interface ExportButtonsProps {
  workData: WorkData[]
}

export default function ExportButtons({ workData }: ExportButtonsProps) {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [isGeneratingCSV, setIsGeneratingCSV] = useState(false)

  const generatePDF = async () => {
    setIsGeneratingPDF(true)
    
    try {
      const doc = new jsPDF()
      
      // Title
      doc.setFontSize(20)
      doc.text('ExtraHour Tracker Report', 20, 30)
      
      // Summary
      doc.setFontSize(14)
      doc.text('Summary', 20, 50)
      
      const totalHours = workData.reduce((sum, month) => sum + month.totalHours, 0)
      const totalRegularHours = workData.reduce((sum, month) => sum + month.regularHours, 0)
      const totalOvertime = workData.reduce((sum, month) => sum + month.overtimeHours, 0)
      
      doc.setFontSize(12)
      doc.text(`Total Hours Worked: ${totalHours.toFixed(1)}`, 20, 65)
      doc.text(`Regular Hours: ${totalRegularHours.toFixed(1)}`, 20, 75)
      doc.text(`Overtime Hours: ${totalOvertime.toFixed(1)}`, 20, 85)
      
      // Monthly breakdown
      doc.setFontSize(14)
      doc.text('Monthly Breakdown', 20, 105)
      
      let yPosition = 120
      workData.forEach((month) => {
        if (yPosition > 280) {
          doc.addPage()
          yPosition = 20
        }
        
        doc.setFontSize(12)
        doc.text(`${month.month} ${month.year}`, 20, yPosition)
        doc.text(`Total: ${month.totalHours.toFixed(1)}h | Regular: ${month.regularHours.toFixed(1)}h | Overtime: ${month.overtimeHours.toFixed(1)}h`, 20, yPosition + 10)
        yPosition += 25
      })
      
      // Add detailed entries
      doc.addPage()
      doc.setFontSize(14)
      doc.text('Detailed Entries', 20, 20)
      
      yPosition = 35
      workData.forEach((month) => {
        month.entries.forEach((entry) => {
          if (yPosition > 280) {
            doc.addPage()
            yPosition = 20
          }
          
          doc.setFontSize(10)
          doc.text(`${entry.date} | Worked: ${entry.hoursWorked}h | Regular: ${entry.regularHours}h | Overtime: ${entry.overtimeHours}h`, 20, yPosition)
          if (entry.notes) {
            doc.text(`Notes: ${entry.notes}`, 20, yPosition + 5)
          }
          yPosition += 15
        })
      })
      
      doc.save('extrahour-tracker-report.pdf')
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Error generating PDF. Please try again.')
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const generateCSV = () => {
    setIsGeneratingCSV(true)
    
    try {
      const csvData = []
      
      // Add headers
      csvData.push(['Date', 'Month', 'Year', 'Hours Worked', 'Regular Hours', 'Overtime Hours', 'Notes'])
      
      // Add data
      workData.forEach((month) => {
        month.entries.forEach((entry) => {
          csvData.push([
            entry.date,
            month.month,
            month.year.toString(),
            entry.hoursWorked.toString(),
            entry.regularHours.toString(),
            entry.overtimeHours.toString(),
            entry.notes || ''
          ])
        })
      })
      
      const csv = Papa.unparse(csvData)
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'extrahour-tracker-report.csv'
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error generating CSV:', error)
      alert('Error generating CSV. Please try again.')
    } finally {
      setIsGeneratingCSV(false)
    }
  }

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <ArrowDownTrayIcon className="h-6 w-6 mr-2" />
        Export Report
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={generatePDF}
          disabled={isGeneratingPDF}
          className="btn-secondary flex items-center justify-center"
        >
          <DocumentTextIcon className="h-5 w-5 mr-2" />
          {isGeneratingPDF ? 'Generating PDF...' : 'Download PDF Report'}
        </button>
        
        <button
          onClick={generateCSV}
          disabled={isGeneratingCSV}
          className="btn-secondary flex items-center justify-center"
        >
          <TableCellsIcon className="h-5 w-5 mr-2" />
          {isGeneratingCSV ? 'Generating CSV...' : 'Download CSV Report'}
        </button>
      </div>
      
      <p className="text-sm text-gray-500 mt-4">
        Export your timesheet data for record-keeping or sharing with HR/management.
      </p>
    </div>
  )
}