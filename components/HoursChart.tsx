'use client'

import { WorkData } from '@/types/workData'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface HoursChartProps {
  data: WorkData[]
}

export default function HoursChart({ data }: HoursChartProps) {
  const chartData = data.map(month => ({
    month: month.month,
    totalHours: month.totalHours,
    regularHours: month.regularHours,
    overtimeHours: month.overtimeHours
  }))

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip 
            formatter={(value: number) => [`${value.toFixed(1)} hours`, '']}
            labelFormatter={(label) => `Month: ${label}`}
          />
          <Legend />
          <Bar dataKey="regularHours" stackId="a" fill="#10B981" name="Regular Hours" />
          <Bar dataKey="overtimeHours" stackId="a" fill="#F59E0B" name="Overtime Hours" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}