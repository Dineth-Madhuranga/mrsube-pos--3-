"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { format, subDays } from "date-fns"
import { CalendarIcon, Download, FileText, BarChart, PieChart, TrendingUp, Loader2 } from "lucide-react"
import { SalesReportChart } from "@/components/reports/sales-report-chart"
import { ProductCategoryChart } from "@/components/reports/product-category-chart"
import { formatCurrency } from "@/lib/utils"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { reportsAPI } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"
import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"
import { Badge } from "@/components/ui/badge"

export default function ReportsPage() {
  const [startDate, setStartDate] = useState<Date | undefined>(subDays(new Date(), 30))
  const [endDate, setEndDate] = useState<Date | undefined>(new Date())
  const [dateRange, setDateRange] = useState<"custom" | "week" | "month" | "year">("month")
  const [isLoading, setIsLoading] = useState(true)
  const [reportData, setReportData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("sales")
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const { toast } = useToast()

  // Fetch report data when date range changes
  useEffect(() => {
    const fetchReportData = async () => {
      setIsLoading(true)
      try {
        let formattedStartDate, formattedEndDate

        if (startDate && endDate) {
          formattedStartDate = format(startDate, "yyyy-MM-dd")
          formattedEndDate = format(endDate, "yyyy-MM-dd")
        }

        const data = await reportsAPI.getReportData(formattedStartDate, formattedEndDate)
        setReportData(data)
      } catch (error) {
        console.error("Failed to fetch report data:", error)
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load report data. Please try again.",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchReportData()
  }, [startDate, endDate, toast])

  // Handle date range selection
  const handleDateRangeChange = (range: "custom" | "week" | "month" | "year") => {
    setDateRange(range)
    const today = new Date()

    switch (range) {
      case "week":
        setStartDate(subDays(today, 7))
        setEndDate(today)
        break
      case "month":
        setStartDate(subDays(today, 30))
        setEndDate(today)
        break
      case "year":
        setStartDate(subDays(today, 365))
        setEndDate(today)
        break
      default:
        // Keep current custom dates
        break
    }
  }

  // Generate and download PDF report
  const handleExportReport = async () => {
    setIsGeneratingPDF(true)

    try {
      // Get report data for PDF
      let formattedStartDate, formattedEndDate

      if (startDate && endDate) {
        formattedStartDate = format(startDate, "yyyy-MM-dd")
        formattedEndDate = format(endDate, "yyyy-MM-dd")
      }

      const reportType = activeTab === "categories" ? "categories" : activeTab === "products" ? "products" : "sales"

      const pdfData = await reportsAPI.generatePDF(reportType, formattedStartDate, formattedEndDate)

      // Create PDF document
      const doc = new jsPDF()

      // Add title and date range
      doc.setFontSize(18)
      doc.text(pdfData.title, 105, 15, { align: "center" })

      doc.setFontSize(12)
      doc.text(`Period: ${pdfData.period}`, 105, 25, { align: "center" })

      // Add generation date
      doc.setFontSize(10)
      doc.text(`Generated on: ${format(new Date(), "PPP")}`, 105, 35, { align: "center" })

      // Add company info
      doc.setFontSize(10)
      doc.text("Mr.Sube Fashion", 20, 45)
      doc.text("123 Fashion Street, Colombo 5, Sri Lanka", 20, 50)

      // Add table based on report type
      if (reportType === "sales") {
        autoTable(doc, {
          head: [["Date", "Orders", "Total", "Profit"]],
          body: pdfData.data.map((row: any) => [
            row.date,
            row.orders,
            formatCurrency(row.total),
            formatCurrency(row.profit),
          ]),
          startY: 60,
        })
      } else if (reportType === "products") {
        autoTable(doc, {
          head: [["Product", "SKU", "Category", "Quantity", "Revenue", "Profit"]],
          body: pdfData.data.map((row: any) => [
            row.name,
            row.sku,
            row.category,
            row.quantity,
            formatCurrency(row.revenue),
            formatCurrency(row.profit),
          ]),
          startY: 60,
        })
      } else {
        autoTable(doc, {
          head: [["Category", "Quantity", "Revenue", "Profit"]],
          body: pdfData.data.map((row: any) => [
            row.category,
            row.quantity,
            formatCurrency(row.revenue),
            formatCurrency(row.profit),
          ]),
          startY: 60,
        })
      }

      // Add summary
      if (reportData?.summary) {
        const finalY = (doc as any).lastAutoTable.finalY || 60

        doc.setFontSize(14)
        doc.text("Summary", 20, finalY + 20)

        doc.setFontSize(10)
        doc.text(`Total Orders: ${reportData.summary.total_orders}`, 20, finalY + 30)
        doc.text(`Total Revenue: ${formatCurrency(reportData.summary.total_revenue)}`, 20, finalY + 40)
        doc.text(`Total Profit: ${formatCurrency(reportData.summary.total_profit)}`, 20, finalY + 50)
        doc.text(`Items Sold: ${reportData.summary.items_sold}`, 120, finalY + 30)
        doc.text(`Unique Customers: ${reportData.summary.unique_customers}`, 120, finalY + 40)
        doc.text(`Average Order Value: ${formatCurrency(reportData.summary.average_order_value)}`, 120, finalY + 50)
      }

      // Save the PDF
      doc.save(`${reportType}_report_${format(new Date(), "yyyy-MM-dd")}.pdf`)

      toast({
        title: "Report Generated",
        description: "Your report has been downloaded as a PDF.",
      })
    } catch (error) {
      console.error("Failed to generate PDF:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate PDF report. Please try again.",
      })
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-2xl font-bold">Sales Reports</h1>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex gap-2">
            <Button
              variant={dateRange === "week" ? "default" : "outline"}
              onClick={() => handleDateRangeChange("week")}
            >
              Last 7 Days
            </Button>
            <Button
              variant={dateRange === "month" ? "default" : "outline"}
              onClick={() => handleDateRangeChange("month")}
            >
              Last 30 Days
            </Button>
            <Button
              variant={dateRange === "year" ? "default" : "outline"}
              onClick={() => handleDateRangeChange("year")}
            >
              Last Year
            </Button>
          </div>

          <div className="flex gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn("w-[240px] justify-start text-left font-normal", !startDate && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, "PPP") : <span>Start date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn("w-[240px] justify-start text-left font-normal", !endDate && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, "PPP") : <span>End date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <Button onClick={handleExportReport} disabled={isGeneratingPDF || isLoading}>
            {isGeneratingPDF ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </>
            )}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading report data...</span>
        </div>
      ) : reportData ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(reportData.summary?.total_revenue || 0)}</div>
                <p className="text-xs text-muted-foreground flex items-center mt-1">
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                  <span className="text-green-500">+18.2%</span> from previous period
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Profit</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(reportData.summary?.total_profit || 0)}</div>
                <p className="text-xs text-muted-foreground flex items-center mt-1">
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                  <span className="text-green-500">+12.5%</span> from previous period
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
                <PieChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {reportData.summary?.total_revenue
                    ? ((reportData.summary.total_profit / reportData.summary.total_revenue) * 100).toFixed(1) + "%"
                    : "0%"}
                </div>
                <p className="text-xs text-muted-foreground flex items-center mt-1">
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                  <span className="text-green-500">+2.4%</span> from previous period
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(reportData.summary?.average_order_value || 0)}</div>
                <p className="text-xs text-muted-foreground flex items-center mt-1">
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                  <span className="text-green-500">+5.3%</span> from previous period
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="sales" className="space-y-4" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="sales">Sales Overview</TabsTrigger>
              <TabsTrigger value="products">Product Performance</TabsTrigger>
              <TabsTrigger value="categories">Category Analysis</TabsTrigger>
            </TabsList>
            <TabsContent value="sales" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Sales Trend</CardTitle>
                  <CardDescription>Daily sales and profit analysis</CardDescription>
                </CardHeader>
                <CardContent className="h-[400px]">
                  <SalesReportChart data={reportData.dailySales || []} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Sales</CardTitle>
                  <CardDescription>Latest transactions and order details</CardDescription>
                </CardHeader>
                <CardContent>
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
                      {reportData.recentOrders?.map((sale: any) => (
                        <TableRow key={sale.id}>
                          <TableCell className="font-medium">{sale.order_number}</TableCell>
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
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="products" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Top Selling Products</CardTitle>
                  <CardDescription>Products with highest sales volume and revenue</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Units Sold</TableHead>
                        <TableHead className="text-right">Revenue</TableHead>
                        <TableHead className="text-right">Profit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportData.productPerformance?.map((product: any) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-xs text-muted-foreground">{product.sku}</div>
                          </TableCell>
                          <TableCell>{product.category}</TableCell>
                          <TableCell className="text-right">{product.sales}</TableCell>
                          <TableCell className="text-right">{formatCurrency(product.revenue)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(product.profit)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="categories" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Sales by Category</CardTitle>
                  <CardDescription>Distribution of sales across product categories</CardDescription>
                </CardHeader>
                <CardContent className="h-[400px]">
                  <ProductCategoryChart data={reportData.categoryData || []} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Category Performance</CardTitle>
                  <CardDescription>Detailed breakdown by product category</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Orders</TableHead>
                        <TableHead className="text-right">Items Sold</TableHead>
                        <TableHead className="text-right">Revenue</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportData.categoryData?.map((category: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{category.name}</TableCell>
                          <TableCell className="text-right">{category.orders}</TableCell>
                          <TableCell className="text-right">{category.items}</TableCell>
                          <TableCell className="text-right">{formatCurrency(category.value)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <div className="text-center">
              <h3 className="text-lg font-medium">No report data available</h3>
              <p className="text-muted-foreground mt-2">
                Try selecting a different date range or check your database connection.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
