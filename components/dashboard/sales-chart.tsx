"use client"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { formatCurrency } from "@/lib/utils"

interface SalesChartProps {
  data: any[]
}

export function SalesChart({ data }: SalesChartProps) {
  // Handle case where data is null, undefined or empty
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[300px]">
        <p className="text-muted-foreground">No sales data available for the selected period</p>
      </div>
    )
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0284c7" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="time"
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => {
              // If the value is in HH:00 format (hourly data), format it nicely
              if (value.includes(":00")) {
                const hour = Number.parseInt(value.split(":")[0])
                return `${hour}${hour >= 12 ? "pm" : "am"}`
              }
              return value
            }}
          />
          <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => formatCurrency(value).split(".")[0]} />
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <Tooltip
            formatter={(value: number) => [formatCurrency(value), "Sales"]}
            labelFormatter={(label) => `${label}`}
          />
          <Area type="monotone" dataKey="sales" stroke="#0284c7" fillOpacity={1} fill="url(#colorSales)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
