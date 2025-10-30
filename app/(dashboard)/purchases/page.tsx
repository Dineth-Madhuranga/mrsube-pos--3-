"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Search, FileText, ShoppingBag, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { AddPurchaseDialog } from "@/components/purchases/add-purchase-dialog"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { formatCurrency } from "@/lib/utils"
import { purchasesAPI } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddPurchaseOpen, setIsAddPurchaseOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const { toast } = useToast()

  // Fetch purchases when component mounts
  useEffect(() => {
    fetchPurchases()
  }, [currentPage])

  const fetchPurchases = async () => {
    try {
      setIsLoading(true)
      const data = await purchasesAPI.getAll()
      setPurchases(data)

      // For pagination - in a real app, you'd get this from the API
      setTotalPages(Math.ceil(data.length / 10))
    } catch (error) {
      console.error("Failed to fetch purchases:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load purchase orders. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Filter purchases based on search term
  const filteredPurchases = purchases.filter(
    (purchase) =>
      purchase.purchase_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      purchase.supplier?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAddPurchase = async (newPurchase: {
    supplier: string
    items: number
    total: number
    status: string
  }) => {
    try {
      await purchasesAPI.create(newPurchase)
      toast({
        title: "Purchase order created",
        description: `New purchase order has been created for ${newPurchase.supplier}`,
      })
      fetchPurchases() // Refresh the purchases list
    } catch (error) {
      console.error("Failed to create purchase order:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create purchase order. Please try again.",
      })
    }
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await purchasesAPI.updateStatus(id, status)
      toast({
        title: "Status updated",
        description: `Purchase order status has been updated to ${status}`,
      })
      fetchPurchases() // Refresh the purchases list
    } catch (error) {
      console.error("Failed to update purchase status:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update purchase status. Please try again.",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "received":
        return <Badge className="bg-green-50 text-green-700 border-green-200">Received</Badge>
      case "pending":
        return <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>
      case "ordered":
        return <Badge className="bg-blue-50 text-blue-700 border-blue-200">Ordered</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  // Calculate summary metrics
  const totalPurchases = purchases.reduce((sum, purchase) => sum + purchase.total_amount, 0)
  const pendingOrders = purchases.filter(
    (purchase) => purchase.status === "pending" || purchase.status === "ordered",
  ).length
  const totalItems = purchases.reduce((sum, purchase) => sum + purchase.total_items, 0)

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Purchase Orders</h1>
        <Button onClick={() => setIsAddPurchaseOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Purchase Order
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Purchases</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalPurchases)}</div>
            <p className="text-xs text-muted-foreground">For the current month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingOrders}</div>
            <p className="text-xs text-muted-foreground">Orders awaiting delivery</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items Ordered</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">Total items in current month</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Purchase Orders</CardTitle>
          <CardDescription>Manage your purchase orders and inventory restocking</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by PO number or supplier..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>PO Number</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Items</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                        <div className="mt-2">Loading purchase orders...</div>
                      </TableCell>
                    </TableRow>
                  ) : filteredPurchases.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        No purchase orders found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPurchases.map((purchase) => (
                      <TableRow key={purchase.id}>
                        <TableCell className="font-medium">{purchase.purchase_number}</TableCell>
                        <TableCell>{new Date(purchase.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>{purchase.supplier}</TableCell>
                        <TableCell className="text-right">{purchase.total_items}</TableCell>
                        <TableCell>{getStatusBadge(purchase.status)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(purchase.total_amount)}</TableCell>
                        <TableCell className="text-right">
                          {purchase.status !== "received" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUpdateStatus(purchase.id, "received")}
                            >
                              Mark as Received
                            </Button>
                          )}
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
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      if (currentPage > 1) setCurrentPage(currentPage - 1)
                    }}
                  />
                </PaginationItem>
                {Array.from({ length: Math.min(totalPages, 3) }).map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      href="#"
                      isActive={currentPage === i + 1}
                      onClick={(e) => {
                        e.preventDefault()
                        setCurrentPage(i + 1)
                      }}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                {totalPages > 3 && <PaginationEllipsis />}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      if (currentPage < totalPages) setCurrentPage(currentPage + 1)
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </CardContent>
      </Card>

      <AddPurchaseDialog
        open={isAddPurchaseOpen}
        onOpenChange={setIsAddPurchaseOpen}
        onAddPurchase={handleAddPurchase}
      />
    </div>
  )
}
