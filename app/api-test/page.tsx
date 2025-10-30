"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

export default function ApiTestPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [apiUrl, setApiUrl] = useState("")
  const [endpoints, setEndpoints] = useState<
    { endpoint: string; status: "loading" | "success" | "error"; message?: string }[]
  >([
    { endpoint: "/dashboard/summary?timeFilter=today", status: "loading" },
    { endpoint: "/dashboard/sales-chart?timeFilter=today", status: "loading" },
    { endpoint: "/dashboard/top-products", status: "loading" },
    { endpoint: "/dashboard/low-stock", status: "loading" },
  ])

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    setApiUrl(url)

    // Test basic connection
    fetch(`${url}/api/products`)
      .then((response) => {
        setIsConnected(response.ok)
        setIsLoading(false)
      })
      .catch((err) => {
        setIsConnected(false)
        setError("Cannot connect to API server")
        setIsLoading(false)
      })
  }, [])

  const testEndpoint = async (endpoint: string, index: number) => {
    const url = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

    try {
      const updatedEndpoints = [...endpoints]
      updatedEndpoints[index].status = "loading"
      setEndpoints(updatedEndpoints)

      const response = await fetch(`${url}/api${endpoint}`)

      if (response.ok) {
        const updatedEndpoints = [...endpoints]
        updatedEndpoints[index].status = "success"
        setEndpoints(updatedEndpoints)
      } else {
        const text = await response.text()
        const updatedEndpoints = [...endpoints]
        updatedEndpoints[index].status = "error"
        updatedEndpoints[index].message = `Status: ${response.status} ${response.statusText}`
        setEndpoints(updatedEndpoints)
      }
    } catch (error) {
      const updatedEndpoints = [...endpoints]
      updatedEndpoints[index].status = "error"
      updatedEndpoints[index].message = error instanceof Error ? error.message : "Unknown error"
      setEndpoints(updatedEndpoints)
    }
  }

  const testAllEndpoints = () => {
    endpoints.forEach((endpoint, index) => {
      testEndpoint(endpoint.endpoint, index)
    })
  }

  return (
    <div className="container py-10">
      <h1 className="text-2xl font-bold mb-6">API Connection Test</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>API Server Connection</CardTitle>
          <CardDescription>Testing connection to {apiUrl}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Testing connection...
            </div>
          ) : isConnected ? (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-600">Connected</AlertTitle>
              <AlertDescription>Successfully connected to the API server.</AlertDescription>
            </Alert>
          ) : (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertTitle>Connection Failed</AlertTitle>
              <AlertDescription>{error || "Could not connect to the API server."}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={() => window.location.reload()}>Retry Connection</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dashboard API Endpoints</CardTitle>
          <CardDescription>Test specific dashboard endpoints</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {endpoints.map((endpoint, index) => (
              <div key={index} className="flex items-center justify-between border-b pb-2">
                <div className="font-mono text-sm">/api{endpoint.endpoint}</div>
                <div className="flex items-center">
                  {endpoint.status === "loading" ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
                  ) : endpoint.status === "success" ? (
                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="mr-2 h-4 w-4 text-destructive" />
                  )}
                  <span
                    className={
                      endpoint.status === "error"
                        ? "text-destructive"
                        : endpoint.status === "success"
                          ? "text-green-600"
                          : "text-muted-foreground"
                    }
                  >
                    {endpoint.status === "loading"
                      ? "Testing..."
                      : endpoint.status === "success"
                        ? "OK"
                        : endpoint.message}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-2"
                    onClick={() => testEndpoint(endpoint.endpoint, index)}
                  >
                    Test
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button onClick={testAllEndpoints}>Test All Endpoints</Button>
          <Button variant="outline" onClick={() => (window.location.href = "/dashboard")}>
            Go to Dashboard
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
