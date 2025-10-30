"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Plus, Minus, Trash2, User, CreditCard, Percent } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { formatCurrency } from "@/lib/utils"
import { ProductSearchDialog } from "@/components/checkout/product-search-dialog"
import { CustomerSearchDialog } from "@/components/checkout/customer-search-dialog"
import { PaymentDialog } from "@/components/checkout/payment-dialog"
import { productsAPI, ordersAPI, settingsAPI, categoriesAPI } from "@/lib/api"
import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<any[]>([])
  const [isProductSearchOpen, setIsProductSearchOpen] = useState(false)
  const [isCustomerSearchOpen, setIsCustomerSearchOpen] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [customer, setCustomer] = useState<any | null>(null)
  const [barcode, setBarcode] = useState("")
  const [products, setProducts] = useState<any[]>([])
  const [settings, setSettings] = useState<any>({})
  const [discountType, setDiscountType] = useState<"fixed" | "percentage">("fixed")
  const [discountValue, setDiscountValue] = useState<string>("0")
  const [categories, setCategories] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()
  const receiptRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Fetch products, categories, and settings when component mounts
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const [productsData, settingsData, categoriesData] = await Promise.all([
          productsAPI.getAll("active"),
          settingsAPI.getAll(),
          categoriesAPI.getAll(),
        ])
        setProducts(productsData)
        setSettings(settingsData)
        setCategories(categoriesData)
      } catch (error) {
        console.error("Failed to fetch initial data:", error)
        toast({
          variant: "destructive",
          title: "Error loading data",
          description: "Failed to load products or settings. Please refresh the page.",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  // Calculate subtotal first
  const subtotal = cartItems.reduce((sum, item) => sum + item.selling_price * item.quantity, 0)

  // Then calculate discount amount
  const discountAmount = (() => {
    const value = Number.parseFloat(discountValue) || 0
    if (discountType === "fixed") {
      return value
    } else {
      // Percentage discount
      return (value / 100) * subtotal
    }
  })()

  // Then calculate the rest
  const discountedSubtotal = Math.max(0, subtotal - discountAmount)
  const taxRate = Number.parseFloat(settings.tax_rate || "7") / 100
  const tax = discountedSubtotal * taxRate
  const total = discountedSubtotal + tax

  const handleQuantityChange = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return

    const product = products.find((p) => p.id === id)
    if (product && newQuantity > product.quantity) {
      toast({
        variant: "destructive",
        title: "Insufficient stock",
        description: `Only ${product.quantity} units of ${product.name} available.`,
      })
      return
    }

    setCartItems(cartItems.map((item) => (item.id === id ? { ...item, quantity: newQuantity } : item)))
  }

  const handleRemoveItem = (id: string) => {
    setCartItems(cartItems.filter((item) => item.id !== id))
  }

  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!barcode.trim()) return

    try {
      // Find product by SKU
      const product = products.find((p) => p.sku.toLowerCase() === barcode.toLowerCase())

      if (product) {
        handleAddProduct(product)
      } else {
        toast({
          variant: "destructive",
          title: "Product not found",
          description: `No product found with SKU: ${barcode}`,
        })
      }
    } catch (error) {
      console.error("Error searching by barcode:", error)
    } finally {
      setBarcode("")
    }
  }

  const handleAddProduct = (product: any) => {
    // Check if product is in stock
    if (product.quantity <= 0) {
      toast({
        variant: "destructive",
        title: "Out of stock",
        description: `${product.name} is currently out of stock.`,
      })
      return
    }

    // Check if product already exists in cart
    const existingItem = cartItems.find((item) => item.id === product.id)

    if (existingItem) {
      // Check if adding one more would exceed available stock
      if (existingItem.quantity + 1 > product.quantity) {
        toast({
          variant: "destructive",
          title: "Insufficient stock",
          description: `Only ${product.quantity} units of ${product.name} available.`,
        })
        return
      }

      // Increase quantity if product already in cart
      handleQuantityChange(product.id, existingItem.quantity + 1)
    } else {
      // Add new product to cart
      setCartItems([...cartItems, { ...product, quantity: 1 }])
    }
  }

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast({
        variant: "destructive",
        title: "Empty cart",
        description: "Please add products to the cart before checkout",
      })
      return
    }

    setIsPaymentOpen(true)
  }

  const handleCompletePayment = async (paymentMethod: string) => {
    try {
      // Create order in the database
      const orderData = {
        customer_id: customer?.id || null,
        items: cartItems.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          actual_price: item.actual_price,
          selling_price: item.selling_price,
        })),
        subtotal,
        discount_type: discountValue === "0" ? null : discountType,
        discount_value: Number.parseFloat(discountValue) || 0,
        discount_amount: discountAmount,
        tax,
        total,
        payment_method: paymentMethod,
      }

      console.log("Sending order data:", JSON.stringify(orderData))

      const response = await ordersAPI.create(orderData)

      toast({
        title: "Order completed",
        description: `Order #${response.order_number} has been created successfully`,
      })

      // Generate receipt automatically
      generatePDF(response.order_number)

      // Reset cart and customer
      setCartItems([])
      setCustomer(null)
      setDiscountValue("0")

      // Refresh products to update stock levels
      const updatedProducts = await productsAPI.getAll("active")
      setProducts(updatedProducts)

      return response.order_number
    } catch (error) {
      console.error("Failed to complete order:", error)
      toast({
        variant: "destructive",
        title: "Order failed",
        description: "There was an error processing your order. Please try again.",
      })
      return null
    }
  }

  const generatePDF = (orderNumber: string) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a5",
    })

    // Add shop name and header
    doc.setFontSize(18)
    doc.text(settings.store_name || "Mr.Sube Fashion", 105, 15, { align: "center" })

    doc.setFontSize(10)
    doc.text(settings.address || "123 Fashion Street, Colombo, Sri Lanka", 105, 22, { align: "center" })
    doc.text(settings.phone || "Tel: +94 11 123 4567", 105, 27, { align: "center" })

    // Add date and receipt number
    const today = new Date()
    const dateStr = today.toLocaleDateString()
    const timeStr = today.toLocaleTimeString()

    doc.setFontSize(10)
    doc.text(`Date: ${dateStr} ${timeStr}`, 15, 35)
    doc.text(`Receipt #: ${orderNumber}`, 15, 40)

    if (customer) {
      doc.text(`Customer: ${customer.name}`, 15, 45)
      doc.text(`Email: ${customer.email}`, 15, 50)
    }

    // Add items table
    const tableColumn = ["Item", "Qty", "Price", "Total"]
    const tableRows = cartItems.map((item) => [
      `${item.name} (${item.size}/${item.color})`,
      item.quantity,
      formatCurrency(item.selling_price).replace("Rs. ", ""),
      formatCurrency(item.selling_price * item.quantity).replace("Rs. ", ""),
    ])

    // Use autoTable plugin
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: customer ? 55 : 45,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185], textColor: 255 },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: "auto" },
        1: { cellWidth: 10, halign: "center" },
        2: { cellWidth: 25, halign: "right" },
        3: { cellWidth: 25, halign: "right" },
      },
    })

    // Get the y position after the table
    const finalY = (doc as any).lastAutoTable.finalY || 120

    // Add summary
    let currentY = finalY + 10
    doc.text(`Subtotal: ${formatCurrency(subtotal).replace("Rs. ", "LKR ")}`, 130, currentY, { align: "right" })
    currentY += 5

    // Add discount if applicable
    if (discountAmount > 0) {
      const discountText =
        discountType === "percentage"
          ? `Discount (${discountValue}%): ${formatCurrency(discountAmount).replace("Rs. ", "LKR ")}`
          : `Discount: ${formatCurrency(discountAmount).replace("Rs. ", "LKR ")}`
      doc.text(discountText, 130, currentY, { align: "right" })
      currentY += 5
    }

    doc.text(`Tax (${(taxRate * 100).toFixed(0)}%): ${formatCurrency(tax).replace("Rs. ", "LKR ")}`, 130, currentY, {
      align: "right",
    })
    currentY += 7

    doc.setFontSize(12)
    doc.text(`Total: ${formatCurrency(total).replace("Rs. ", "LKR ")}`, 130, currentY, { align: "right" })

    // Add footer
    doc.setFontSize(8)
    doc.text(settings.receipt_footer || "Thank you for shopping with Mr.Sube Fashion!", 105, finalY + 35, {
      align: "center",
    })
    doc.text("Please keep this receipt for any returns or exchanges.", 105, finalY + 40, { align: "center" })

    // Save the PDF
    doc.save(`MrSube_Receipt_${orderNumber}.pdf`)

    toast({
      title: "Receipt generated",
      description: "The receipt has been downloaded as a PDF",
    })
  }

  // Filter products based on category and search query
  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory
    const matchesSearch =
      searchQuery === "" ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesCategory && matchesSearch
  })

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <form onSubmit={handleBarcodeSubmit} className="flex w-full items-center space-x-2">
              <Input
                type="text"
                placeholder="Scan barcode..."
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className="flex-1"
              />
              <Button type="submit">Add</Button>
            </form>
          </div>
          <Button onClick={() => setIsProductSearchOpen(true)}>
            <Search className="mr-2 h-4 w-4" /> Search Products
          </Button>
        </div>

        {/* Product Catalog Section */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Product Catalog</CardTitle>
            <CardDescription>Quick add products to cart</CardDescription>
            <div className="flex flex-col sm:flex-row gap-4 mt-2">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.name}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No products found matching your criteria</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredProducts.map((product) => (
                  <Card key={product.id} className="overflow-hidden">
                    <CardContent className="p-3">
                      <div className="flex flex-col h-full">
                        <div className="font-medium line-clamp-1">{product.name}</div>
                        <div className="text-sm text-muted-foreground mb-1">{product.sku}</div>
                        <div className="flex items-center gap-2 mb-1">
                          <div
                            className="h-3 w-3 rounded-full border"
                            style={{
                              backgroundColor: product.color.toLowerCase(),
                              borderColor:
                                product.color.toLowerCase() === "white" ? "#e2e8f0" : product.color.toLowerCase(),
                            }}
                          />
                          <span className="text-xs">
                            {product.size} / {product.color}
                          </span>
                        </div>
                        <div className="flex justify-between items-center mt-auto pt-2">
                          <div className="font-semibold">{formatCurrency(product.selling_price)}</div>
                          <div className="flex items-center gap-1">
                            <Badge variant={product.quantity > 10 ? "outline" : "destructive"} className="text-xs">
                              {product.quantity} in stock
                            </Badge>
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={product.quantity <= 0}
                              onClick={() => handleAddProduct(product)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Shopping Cart</CardTitle>
            <CardDescription>Items added to the current transaction</CardDescription>
          </CardHeader>
          <CardContent>
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="rounded-full bg-muted p-3">
                  <Search className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">No items in cart</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add items by scanning barcode or searching for products
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Size/Color</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cartItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-sm text-muted-foreground">{item.sku}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span>{item.size}</span>
                          <span className="flex items-center gap-1">
                            <div
                              className="h-3 w-3 rounded-full border"
                              style={{
                                backgroundColor: item.color.toLowerCase(),
                                borderColor:
                                  item.color.toLowerCase() === "white" ? "#e2e8f0" : item.color.toLowerCase(),
                              }}
                            />
                            {item.color}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(item.selling_price)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(item.selling_price * item.quantity)}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleRemoveItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Customer</CardTitle>
            <CardDescription>Customer information for this transaction</CardDescription>
          </CardHeader>
          <CardContent>
            {customer ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="font-medium">{customer.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {customer.email} | {customer.phone}
                    </div>
                  </div>
                </div>
                <div className="text-sm">
                  <div className="font-medium">Address:</div>
                  <div className="text-muted-foreground">{customer.address}</div>
                </div>
                <div className="text-sm">
                  <div className="font-medium">Loyalty Points:</div>
                  <div>{customer.loyaltyPoints || 0} points</div>
                </div>
                <Button variant="outline" className="w-full" onClick={() => setCustomer(null)}>
                  Remove Customer
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <div className="rounded-full bg-muted p-3">
                  <User className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">No customer selected</h3>
                <p className="mt-2 text-sm text-muted-foreground">Add a customer to this transaction</p>
                <Button className="mt-4" onClick={() => setIsCustomerSearchOpen(true)}>
                  Add Customer
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
            <CardDescription>Transaction details and totals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>

            {/* Discount Section */}
            <div className="border-t pt-4 pb-2">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium flex items-center">
                  <Percent className="h-4 w-4 mr-1" /> Discount
                </span>
                <div className="flex items-center gap-2">
                  <Select
                    value={discountType}
                    onValueChange={(value) => setDiscountType(value as "fixed" | "percentage")}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fixed">Fixed</SelectItem>
                      <SelectItem value="percentage">Percentage</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    min="0"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-[80px]"
                  />
                </div>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Discount Amount</span>
                  <span className="text-green-600">-{formatCurrency(discountAmount)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax ({(taxRate * 100).toFixed(0)}%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="border-t pt-4 flex justify-between font-medium text-lg">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>

            <Button className="w-full" size="lg" onClick={handleCheckout} disabled={cartItems.length === 0}>
              <CreditCard className="mr-2 h-5 w-5" />
              Checkout
            </Button>
          </CardContent>
        </Card>
      </div>

      <ProductSearchDialog
        open={isProductSearchOpen}
        onOpenChange={setIsProductSearchOpen}
        onSelect={handleAddProduct}
      />

      <CustomerSearchDialog open={isCustomerSearchOpen} onOpenChange={setIsCustomerSearchOpen} onSelect={setCustomer} />

      <PaymentDialog
        open={isPaymentOpen}
        onOpenChange={setIsPaymentOpen}
        total={total}
        onComplete={handleCompletePayment}
        generateReceipt={generatePDF}
      />
    </div>
  )
}
