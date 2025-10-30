import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, ShoppingBag, DollarSign } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface ProfitSummaryProps {
  cost: number
  revenue: number
  profit: number
  itemsSold: number
  timeFilter: string
}

export function ProfitSummary({ cost, revenue, profit, itemsSold, timeFilter }: ProfitSummaryProps) {
  const profitMargin = (profit / revenue) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profit Summary</CardTitle>
        <CardDescription>
          {timeFilter === "today"
            ? "Today's profit summary"
            : timeFilter === "weekly"
              ? "This week's profit summary"
              : "This month's profit summary"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col space-y-2 p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Total Revenue</span>
              <DollarSign className="h-4 w-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold">{formatCurrency(revenue)}</div>
          </div>

          <div className="flex flex-col space-y-2 p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Total Cost</span>
              <DollarSign className="h-4 w-4 text-red-500" />
            </div>
            <div className="text-2xl font-bold">{formatCurrency(cost)}</div>
          </div>

          <div className="flex flex-col space-y-2 p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Total Profit</span>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </div>
            <div className="text-2xl font-bold">{formatCurrency(profit)}</div>
            <div className="text-sm text-muted-foreground">
              Profit Margin: <span className="font-medium text-green-500">{profitMargin.toFixed(2)}%</span>
            </div>
          </div>

          <div className="flex flex-col space-y-2 p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Items Sold</span>
              <ShoppingBag className="h-4 w-4 text-purple-500" />
            </div>
            <div className="text-2xl font-bold">{itemsSold}</div>
            <div className="text-sm text-muted-foreground">
              Avg. Profit per Item: <span className="font-medium">{formatCurrency(profit / itemsSold)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
