"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"

// Mock data for recent sales
const recentSales = [
  {
    id: "INV-001",
    date: "2023-05-25",
    customer: "John Doe",
    items: 5,
    status: "completed",
    total: 12500,
  },
  {
    id: "INV-002",
    date: "2023-05-25",
    customer: "Jane Smith",
    items: 3,
    status: "completed",
    total: 8750,
  },
  {
    id: "INV-003",
    date: "2023-05-24",
    customer: "Robert Johnson",
    items: 7,
    status: "completed",
    total: 18900,
  },
  {
    id: "INV-004",
    date: "2023-05-24",
    customer: "Emily Davis",
    items: 2,
    status: "completed",
    total: 5200,
  },
  {
    id: "INV-005",
    date: "2023-05-23",
    customer: "Michael Wilson",
    items: 4,
    status: "completed",
    total: 9800,
  },
]

export function SalesTable() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Items</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {recentSales.map((sale) => (
          <TableRow key={sale.id}>
            <TableCell className="font-medium">{sale.id}</TableCell>
            <TableCell>{sale.date}</TableCell>
            <TableCell>{sale.customer}</TableCell>
            <TableCell>{sale.items}</TableCell>
            <TableCell>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                {sale.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">{formatCurrency(sale.total)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
