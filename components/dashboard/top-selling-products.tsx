import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatCurrency } from "@/lib/utils"

interface TopSellingProductsProps {
  products: any[]
}

export function TopSellingProducts({ products }: TopSellingProductsProps) {
  // Handle case where products is null, undefined or empty
  if (!products || products.length === 0) {
    return (
      <div className="flex items-center justify-center h-[200px]">
        <p className="text-muted-foreground">No product sales data available</p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead className="text-right">Sales</TableHead>
          <TableHead className="text-right">Revenue</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <img
                  src={product.image || "/placeholder.svg?height=40&width=40"}
                  alt={product.name}
                  className="h-10 w-10 rounded-md object-cover"
                />
                <div>
                  <div className="font-medium">{product.name}</div>
                  <div className="text-sm text-muted-foreground">{product.category}</div>
                </div>
              </div>
            </TableCell>
            <TableCell className="text-right">{product.sales}</TableCell>
            <TableCell className="text-right font-medium">{formatCurrency(product.revenue || 0)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
