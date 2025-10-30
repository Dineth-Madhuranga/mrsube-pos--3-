"use client"

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { formatCurrency } from "@/lib/utils"

interface ProductCategoryChartProps {
  data: any[]
}

// Define a set of colors for the chart
const COLORS = [
  "#0284c7",
  "#ec4899",
  "#f59e0b",
  "#8b5cf6",
  "#10b981",
  "#6366f1",
  "#ef4444",
  "#0ea5e9",
  "#14b8a6",
  "#f97316",
]

export function ProductCategoryChart({ data }: ProductCategoryChartProps) {
  // Handle case where data is null, undefined or empty
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[300px]">
        <p className="text-muted-foreground">No category data available</p>
      </div>
    )
  }

  // Format data for the chart and add colors
  const chartData = data.map((item, index) => ({
    name: item.name,
    value: item.value,
    color: COLORS[index % COLORS.length],
  }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={150}
          fill="#8884d8"
          dataKey="value"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => formatCurrency(value)} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
