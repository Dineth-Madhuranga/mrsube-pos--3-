"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Search, Filter, Edit, Trash2, Power, AlertTriangle, Minus } from "lucide-react"
import { AddProductDialog } from "@/components/inventory/add-product-dialog"
import { formatCurrency } from "@/lib/utils"
import { productsAPI } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"
import { EditProductDialog } from "@/components/inventory/edit-product-dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function InventoryPage() {
  const [products, setProducts] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isAddProductOpen, setIsAddProductOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [statusColumnExists, setStatusColumnExists] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    checkStatusColumn()
    fetchProducts()
  }, [statusFilter])

  const checkStatusColumn = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/system/check-status-column`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      const data = await response.json()
      setStatusColumnExists(data.statusColumnExists)
    } catch (error) {
      console.error("Failed to check status column:", error)
      setStatusColumnExists(false)
    }
  }

  const fetchProducts = async () => {
    try {
      setIsLoading(true)
      // If status column doesn't exist, don't filter by status
      const filter = statusColumnExists ? statusFilter : "all"
      const data = await productsAPI.getAll(filter)
      setProducts(data)
    } catch (error) {
      console.error("Failed to fetch products:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch products. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Filter products based on search term and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  const handleAddProduct = async (newProduct: any) => {
    try {
      // If status column doesn't exist, remove status from the product
      if (!statusColumnExists) {
        delete newProduct.status
      }

      await productsAPI.add(newProduct)
      toast({
        title: "Product added",
        description: `${newProduct.name} has been added to inventory`,
      })
      fetchProducts() // Refresh the product list
    } catch (error) {
      console.error("Failed to add product:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add product. Please try again.",
      })
    }
  }

  // Update the handleDeleteProduct function to handle products that can't be deleted
  const handleDeleteProduct = async (id: string) => {
    try {
      if (!confirm("Are you sure you want to delete this product?")) {
        return
      }

      try {
        const result = await productsAPI.delete(id)

        toast({
          title: result.action === "deleted" ? "Product deleted" : "Product deactivated",
          description: result.message,
        })

        fetchProducts() // Refresh the product list
      } catch (error: any) {
        if (error.message && error.message.includes("Cannot delete product as it is referenced in orders")) {
          toast({
            variant: "destructive",
            title: "Cannot Delete Product",
            description:
              "This product is referenced in orders. Please run the SQL script to add the status column for soft deletion.",
          })
        } else {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to process product. Please try again.",
          })
        }
        console.error("Failed to process product:", error)
      }
    } catch (error) {
      console.error("Error in delete handler:", error)
    }
  }

  // Add an edit product function (you'll need to create an EditProductDialog component)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [isEditProductOpen, setIsEditProductOpen] = useState(false)

  const handleEditProduct = (product: any) => {
    setSelectedProduct(product)
    setIsEditProductOpen(true)
  }

  const handleUpdateProduct = async (updatedProduct: any) => {
    try {
      // If status column doesn't exist, remove status from the product
      if (!statusColumnExists) {
        delete updatedProduct.status
      }

      // Make sure we're sending the product ID correctly
      const id = updatedProduct.id.toString()
      await productsAPI.update(id, updatedProduct)

      toast({
        title: "Product updated",
        description: `${updatedProduct.name} has been updated`,
      })

      fetchProducts() // Refresh the product list
      setIsEditProductOpen(false)
    } catch (error) {
      console.error("Failed to update product:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update product. Please try again.",
      })
    }
  }

  // Add a function to toggle product status
  const handleToggleStatus = async (product: any) => {
    if (!statusColumnExists) {
      toast({
        variant: "destructive",
        title: "Status Column Missing",
        description: "Please run the SQL script to add the status column before toggling status.",
      })
      return
    }

    try {
      const newStatus = product.status === "active" ? "inactive" : "active"
      const result = await productsAPI.toggleStatus(product.id.toString(), newStatus)

      toast({
        title: `Product ${newStatus === "active" ? "activated" : "deactivated"}`,
        description: result.message,
      })

      fetchProducts() // Refresh the product list
    } catch (error: any) {
      if (error.message && error.message.includes("Status column does not exist")) {
        toast({
          variant: "destructive",
          title: "Status Column Missing",
          description: "Please run the SQL script to add the status column before toggling status.",
        })
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to toggle product status. Please try again.",
        })
      }
      console.error("Failed to toggle product status:", error)
    }
  }

  // Add function to update product quantity
  const handleQuantityChange = async (id: string, newQuantity: number) => {
    try {
      if (newQuantity < 0) {
        toast({
          variant: "destructive",
          title: "Invalid quantity",
          description: "Quantity cannot be negative",
        })
        return
      }

      await productsAPI.updateQuantity(id, newQuantity)

      // Update the local state
      setProducts(
        products.map((product) => (product.id.toString() === id ? { ...product, quantity: newQuantity } : product)),
      )

      toast({
        title: "Quantity updated",
        description: "Product quantity has been updated successfully",
      })
    } catch (error) {
      console.error("Failed to update quantity:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update product quantity. Please try again.",
      })
    }
  }

  // Get unique categories for filter
  const categories = ["all", ...new Set(products.map((product) => product.category))]

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Inventory Management</h1>
        <Button onClick={() => setIsAddProductOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Product
        </Button>
      </div>

      {!statusColumnExists && (
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Status Column Missing</AlertTitle>
          <AlertDescription>
            The status column is missing from your products table. Please run the SQL script in{" "}
            <code>backend/add-status-column.sql</code> to add it. This will enable soft deletion and status filtering.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Product Inventory</CardTitle>
          <CardDescription>Manage your product inventory, stock levels, and product details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category === "all" ? "All Categories" : category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {statusColumnExists && (
                <div className="flex items-center gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Products</SelectItem>
                      <SelectItem value="active">Active Only</SelectItem>
                      <SelectItem value="inactive">Inactive Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Product Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead className="text-right">Cost Price</TableHead>
                    <TableHead className="text-right">Selling Price</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    {statusColumnExists && <TableHead>Status</TableHead>}
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={statusColumnExists ? 10 : 9} className="text-center py-8">
                        Loading products...
                      </TableCell>
                    </TableRow>
                  ) : filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={statusColumnExists ? 10 : 9} className="text-center py-8">
                        No products found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product) => (
                      <TableRow key={product.id} className={product.status === "inactive" ? "opacity-60" : ""}>
                        <TableCell className="font-medium">{product.sku}</TableCell>
                        <TableCell>{product.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{product.category}</Badge>
                        </TableCell>
                        <TableCell>{product.size}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div
                              className="h-4 w-4 rounded-full border"
                              style={{
                                backgroundColor: product.color.toLowerCase(),
                                borderColor:
                                  product.color.toLowerCase() === "white" ? "#e2e8f0" : product.color.toLowerCase(),
                              }}
                            />
                            {product.color}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(product.actual_price)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(product.selling_price)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => {
                                const newQuantity = Math.max(0, product.quantity - 1)
                                handleQuantityChange(product.id.toString(), newQuantity)
                              }}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <Input
                              type="number"
                              value={product.quantity}
                              onChange={(e) => {
                                const newQuantity = Number.parseInt(e.target.value) || 0
                                handleQuantityChange(product.id.toString(), newQuantity)
                              }}
                              className="w-16 mx-1 text-center"
                              min="0"
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => {
                                const newQuantity = product.quantity + 1
                                handleQuantityChange(product.id.toString(), newQuantity)
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                        {statusColumnExists && (
                          <TableCell>
                            <Badge variant={product.status === "active" ? "success" : "secondary"}>
                              {product.status === "active" ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                        )}
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {statusColumnExists && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleToggleStatus(product)}
                                title={product.status === "active" ? "Deactivate" : "Activate"}
                              >
                                <Power
                                  className={`h-4 w-4 ${product.status === "active" ? "text-green-500" : "text-gray-500"}`}
                                />
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => handleEditProduct(product)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteProduct(product.id.toString())}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href="#" />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#" isActive>
                    1
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#">2</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#">3</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext href="#" />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </CardContent>
      </Card>

      <AddProductDialog
        open={isAddProductOpen}
        onOpenChange={setIsAddProductOpen}
        onAddProduct={handleAddProduct}
        statusColumnExists={statusColumnExists}
      />
      <EditProductDialog
        open={isEditProductOpen}
        onOpenChange={setIsEditProductOpen}
        onUpdateProduct={handleUpdateProduct}
        product={selectedProduct}
        statusColumnExists={statusColumnExists}
      />
    </div>
  )
}
