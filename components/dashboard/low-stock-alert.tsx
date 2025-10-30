import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ShoppingBag } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface LowStockAlertProps {
  products: any[]
}

export function LowStockAlert({ products }: LowStockAlertProps) {
  // Handle case where products is null, undefined or empty
  if (!products || products.length === 0) {
    return (
      <div className="flex items-center justify-center h-[200px]">
        <p className="text-muted-foreground">No low stock items found</p>
      </div>
    )
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>SKU</TableHead>
            <TableHead>Product Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Size/Color</TableHead>
            <TableHead className="text-right">Selling Price</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
            <TableHead className="text-right">Reorder Level</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell className="font-medium">{product.sku}</TableCell>
              <TableCell>{product.name}</TableCell>
              <TableCell>
                <Badge variant="outline">{product.category}</Badge>
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span>{product.size}</span>
                  <span className="flex items-center gap-1">
                    <div
                      className="h-3 w-3 rounded-full border"
                      style={{
                        backgroundColor: product.color?.toLowerCase() || "transparent",
                        borderColor:
                          product.color?.toLowerCase() === "white"
                            ? "#e2e8f0"
                            : product.color?.toLowerCase() || "#e2e8f0",
                      }}
                    />
                    {product.color}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right">{formatCurrency(product.selling_price || 0)}</TableCell>
              <TableCell className="text-right text-red-500 font-medium">{product.quantity}</TableCell>
              <TableCell className="text-right">{product.reorderLevel || 10}</TableCell>
              <TableCell className="text-right">
                <Button variant="outline" size="sm">
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  Reorder
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
