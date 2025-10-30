"use client"

import { TableCell } from "@/components/ui/table"

import { TableBody } from "@/components/ui/table"

import { TableHead } from "@/components/ui/table"

import { TableRow } from "@/components/ui/table"

import { TableHeader } from "@/components/ui/table"

import { Table } from "@/components/ui/table"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { Plus, Minus, X } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

const formSchema = z.object({
  supplier: z.string().min(1, { message: "Please select a supplier" }),
  status: z.string().min(1, { message: "Please select a status" }),
})

// Mock data for products
const products = [
  {
    id: "1",
    sku: "MS-001",
    name: "Men's Classic T-Shirt",
    actual_price: 1500,
  },
  {
    id: "2",
    sku: "MS-002",
    name: "Women's Summer Dress",
    actual_price: 3500,
  },
  {
    id: "3",
    sku: "MS-003",
    name: "Kids Denim Jeans",
    actual_price: 2000,
  },
  {
    id: "4",
    sku: "MS-004",
    name: "Leather Belt",
    actual_price: 1200,
  },
]

export function AddPurchaseDialog({
  open,
  onOpenChange,
  onAddPurchase,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddPurchase: (purchase: { supplier: string; items: number; total: number; status: string }) => void
}) {
  const { toast } = useToast()
  const [selectedProducts, setSelectedProducts] = useState<
    Array<{ id: string; sku: string; name: string; actual_price: number; quantity: number }>
  >([])
  const [productId, setProductId] = useState("")
  const [quantity, setQuantity] = useState(1)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      supplier: "",
      status: "ordered",
    },
  })

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (selectedProducts.length === 0) {
      toast({
        title: "No products selected",
        description: "Please add at least one product to the purchase order",
        variant: "destructive",
      })
      return
    }

    const totalItems = selectedProducts.reduce((sum, product) => sum + product.quantity, 0)
    const totalAmount = selectedProducts.reduce((sum, product) => sum + product.actual_price * product.quantity, 0)

    onAddPurchase({
      supplier: values.supplier,
      items: totalItems,
      total: totalAmount,
      status: values.status,
    })

    toast({
      title: "Purchase order created",
      description: `New purchase order has been created for ${values.supplier}`,
    })

    // Reset form
    form.reset()
    setSelectedProducts([])
    onOpenChange(false)
  }

  const handleAddProduct = () => {
    if (!productId || quantity < 1) return

    const product = products.find((p) => p.id === productId)
    if (!product) return

    const existingProduct = selectedProducts.find((p) => p.id === productId)
    if (existingProduct) {
      setSelectedProducts(
        selectedProducts.map((p) => (p.id === productId ? { ...p, quantity: p.quantity + quantity } : p)),
      )
    } else {
      setSelectedProducts([
        ...selectedProducts,
        {
          id: product.id,
          sku: product.sku,
          name: product.name,
          actual_price: product.actual_price,
          quantity,
        },
      ])
    }

    setProductId("")
    setQuantity(1)
  }

  const handleRemoveProduct = (id: string) => {
    setSelectedProducts(selectedProducts.filter((p) => p.id !== id))
  }

  const handleUpdateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return
    setSelectedProducts(selectedProducts.map((p) => (p.id === id ? { ...p, quantity: newQuantity } : p)))
  }

  const totalAmount = selectedProducts.reduce((sum, product) => sum + product.actual_price * product.quantity, 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Purchase Order</DialogTitle>
          <DialogDescription>Add products to create a new purchase order</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="supplier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Supplier</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select supplier" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Fashion Wholesale Inc.">Fashion Wholesale Inc.</SelectItem>
                        <SelectItem value="Style Creators Ltd.">Style Creators Ltd.</SelectItem>
                        <SelectItem value="Junior Apparel Co.">Junior Apparel Co.</SelectItem>
                        <SelectItem value="Accessory World">Accessory World</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="ordered">Ordered</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="received">Received</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <div className="font-medium">Add Products</div>
              <div className="flex gap-2">
                <Select value={productId} onValueChange={setProductId}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} ({product.sku}) - {formatCurrency(product.actual_price)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex items-center border rounded-md">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-r-none"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <div className="h-8 w-10 flex items-center justify-center">{quantity}</div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-l-none"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button type="button" onClick={handleAddProduct}>
                  Add
                </Button>
              </div>

              {selectedProducts.length > 0 ? (
                <div className="border rounded-md overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{product.name}</div>
                              <div className="text-sm text-muted-foreground">{product.sku}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">{formatCurrency(product.actual_price)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handleUpdateQuantity(product.id, product.quantity - 1)}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <div className="w-8 text-center">{product.quantity}</div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handleUpdateQuantity(product.id, product.quantity + 1)}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(product.actual_price * product.quantity)}
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveProduct(product.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell colSpan={3} className="text-right font-medium">
                          Total
                        </TableCell>
                        <TableCell className="text-right font-bold">{formatCurrency(totalAmount)}</TableCell>
                        <TableCell></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground border rounded-md">No products added yet</div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Purchase Order</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
