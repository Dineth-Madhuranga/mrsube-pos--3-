"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DollarSign,
  Users,
  CreditCard,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react"
import { SalesChart } from "@/components/dashboard/sales-chart"
import { TopSellingProducts } from "@/components/dashboard/top-selling-products"
import { LowStockAlert } from "@/components/dashboard/low-stock-alert"
import { ProfitSummary } from "@/components/dashboard/profit-summary"
import { formatCurrency } from "@/lib/utils"
import { dashboardAPI } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

// Add this function at the top of your component
const fallbackData = {
  summary: {
    revenue: 0,
    transactions: 0,
    customers: 0,
    lowStockItems: 0,
    cost: 0,
    profit: 0,
    itemsSold: 0,
    percentChanges: { revenue: 0, transactions: 0, customers: 0, lowStock: 0 },
  },
  salesChart: [],
  topProducts: [],
  lowStock: [],
}

export default function DashboardPage() {
  const [timeFilter, setTimeFilter] = useState("today")
  const [summaryData, setSummaryData] = useState<any>(null)
  const [salesChartData, setSalesChartData] = useState<any[]>([])
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date())
  const { toast } = useToast()

  // Set up auto-refresh every 5 minutes
  useEffect(() => {
    const refreshInterval = setInterval(
      () => {
        fetchDashboardData(false)
      },
      5 * 60 * 1000,
    ) // 5 minutes

    return () => clearInterval(refreshInterval)
  }, [timeFilter])

  // Update the useEffect to use a more reliable approach
  useEffect(() => {
    fetchDashboardData(true)
  }, [timeFilter])

  const fetchDashboardData = async (showLoading = true) => {
    if (showLoading) {
      setIsLoading(true)
    } else {
      setIsRefreshing(true)
    }

    setError(null)

    // Get the API URL
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

    try {
      // First check if the server is reachable
      const healthCheck = await fetch(`${apiUrl}/api/health`)
        .then((res) => res.ok)
        .catch(() => false)

      if (!healthCheck) {
        setError("Cannot connect to the API server. Please make sure it's running.")
        setIsLoading(false)
        setIsRefreshing(false)
        setSummaryData(fallbackData.summary)
        setSalesChartData(fallbackData.salesChart)
        setTopProducts(fallbackData.topProducts)
        setLowStockProducts(fallbackData.lowStock)
        return
      }

      // If server is reachable, try to fetch data
      const [summaryResult, salesChartResult, topProductsResult, lowStockResult] = await Promise.allSettled([
        dashboardAPI.getSummary(timeFilter),
        dashboardAPI.getSalesChart(timeFilter),
        dashboardAPI.getTopProducts(),
        dashboardAPI.getLowStock(),
      ])

      // Process results
      if (summaryResult.status === "fulfilled") {
        setSummaryData(summaryResult.value)
      } else {
        console.error("Summary data error:", summaryResult.reason)
        setSummaryData(fallbackData.summary)
      }

      if (salesChartResult.status === "fulfilled") {
        setSalesChartData(salesChartResult.value)
      } else {
        console.error("Sales chart data error:", salesChartResult.reason)
        setSalesChartData(fallbackData.salesChart)
      }

      if (topProductsResult.status === "fulfilled") {
        setTopProducts(topProductsResult.value)
      } else {
        console.error("Top products data error:", topProductsResult.reason)
        setTopProducts(fallbackData.topProducts)
      }

      if (lowStockResult.status === "fulfilled") {
        setLowStockProducts(lowStockResult.value)
      } else {
        console.error("Low stock data error:", lowStockResult.reason)
        setLowStockProducts(fallbackData.lowStock)
      }

      setLastRefreshed(new Date())

      if (!showLoading && !isLoading) {
        toast({
          title: "Dashboard refreshed",
          description: "Latest data has been loaded",
        })
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
      setError("Failed to load dashboard data. Please check server connection.")
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  const handleRefresh = () => {
    fetchDashboardData(false)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-lg text-muted-foreground">Loading dashboard data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>

        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <div className="flex gap-2">
            <Tabs value={timeFilter} onValueChange={(value) => setTimeFilter(value)}>
              <TabsList>
                <TabsTrigger value="today">Today</TabsTrigger>
                <TabsTrigger value="weekly">Weekly</TabsTrigger>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-lg">
          <AlertCircle className="h-16 w-16 text-destructive mb-4" />
          <h2 className="text-xl font-bold">Connection Error</h2>
          <p className="text-muted-foreground text-center max-w-md mt-2">
            Cannot connect to the database or API server. Please make sure your backend server is running at{" "}
            <span className="font-mono">{process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}</span>
          </p>
          <Button variant="default" className="mt-4" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex gap-2 items-center">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing} className="mr-2">
            <RefreshCw className={`h-4 w-4 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <Tabs value={timeFilter} onValueChange={(value) => setTimeFilter(value)}>
            <TabsList>
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="text-xs text-muted-foreground text-right">Last updated: {lastRefreshed.toLocaleTimeString()}</div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summaryData.revenue || 0)}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              {(summaryData.percentChanges?.revenue || 0) > 0 ? (
                <>
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                  <span className="text-green-500">+{summaryData.percentChanges?.revenue || 0}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="mr-1 h-4 w-4 text-red-500" />
                  <span className="text-red-500">{summaryData.percentChanges?.revenue || 0}%</span>
                </>
              )}
              {" from last period"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{summaryData.transactions || 0}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              {(summaryData.percentChanges?.transactions || 0) > 0 ? (
                <>
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                  <span className="text-green-500">+{summaryData.percentChanges?.transactions || 0}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="mr-1 h-4 w-4 text-red-500" />
                  <span className="text-red-500">{summaryData.percentChanges?.transactions || 0}%</span>
                </>
              )}
              {" from last period"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{summaryData.customers || 0}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              {(summaryData.percentChanges?.customers || 0) > 0 ? (
                <>
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                  <span className="text-green-500">+{summaryData.percentChanges?.customers || 0}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="mr-1 h-4 w-4 text-red-500" />
                  <span className="text-red-500">{summaryData.percentChanges?.customers || 0}%</span>
                </>
              )}
              {" from last period"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryData.lowStockItems || 0}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <TrendingDown className="mr-1 h-4 w-4 text-red-500" />
              <span className="text-red-500">+{summaryData.percentChanges?.lowStock || 0}</span> from last week
            </p>
          </CardContent>
        </Card>
      </div>

      <ProfitSummary
        cost={summaryData.cost || 0}
        revenue={summaryData.revenue || 0}
        profit={summaryData.profit || 0}
        itemsSold={summaryData.itemsSold || 0}
        timeFilter={timeFilter}
      />

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Sales Overview</CardTitle>
                <CardDescription>Daily sales performance for the current month</CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <SalesChart data={salesChartData} />
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
                <CardDescription>Products with highest sales this month</CardDescription>
              </CardHeader>
              <CardContent>
                <TopSellingProducts products={topProducts} />
              </CardContent>
            </Card>
          </div>
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Low Stock Alert</CardTitle>
                <CardDescription>Products that need to be restocked soon</CardDescription>
              </CardHeader>
              <CardContent>
                <LowStockAlert products={lowStockProducts} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Advanced Analytics</CardTitle>
              <CardDescription>Detailed analysis of your store performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] flex items-center justify-center border rounded-md">
                <p className="text-muted-foreground">Advanced analytics will be available here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generated Reports</CardTitle>
              <CardDescription>View and download your store reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] flex items-center justify-center border rounded-md">
                <p className="text-muted-foreground">Reports will be available here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
