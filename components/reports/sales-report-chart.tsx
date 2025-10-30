"use client"

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { formatCurrency } from "@/lib/utils"

interface SalesReportChartProps {
  data: any[]
}

export function SalesReportChart({ data }: SalesReportChartProps) {
  // Handle case where data is null, undefined or empty
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[300px]">
        <p className="text-muted-foreground">No sales data available</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{
          top: 20,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
        <Tooltip formatter={(value: number) => formatCurrency(value)} labelFormatter={(label) => `Date: ${label}`} />
        <Legend />
        <Bar dataKey="total" name="Sales" fill="#0284c7" />
        <Bar dataKey="profit" name="Profit" fill="#22c55e" />
      </BarChart>
    </ResponsiveContainer>
  )
}
