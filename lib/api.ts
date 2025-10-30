import { toast } from "@/components/ui/use-toast"

// Make sure this URL is correct - notice we're removing "/api" from the end
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

// Helper function to handle API responses
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    const errorMessage = errorData.error || "Something went wrong"
    toast({
      variant: "destructive",
      title: "Error",
      description: errorMessage,
    })
    throw new Error(errorMessage)
  }
  return response.json()
}

// Get token from localStorage
const getToken = () => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token")
    return token
  }
  return null
}

// Replace the apiRequest function with this real implementation:
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getToken()

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }

  // Make sure we're using the correct URL format
  const url = `${API_URL}/api${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`
  console.log(`Making request to ${url}`)

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    })

    // Log the response status for debugging
    console.log(`Response status for ${endpoint}:`, response.status)

    if (!response.ok) {
      // Try to parse the error response, but don't fail if it's not valid JSON
      let errorMessage = "Something went wrong"
      let errorData = {}

      try {
        errorData = await response.clone().json()
        errorMessage = errorData.error || errorMessage
      } catch (e) {
        // If we can't parse JSON, try to get the text
        try {
          const text = await response.text()
          console.error("Non-JSON response:", text.substring(0, 100) + "...")
          errorMessage = `Server error: ${response.status} ${response.statusText}`
        } catch (textError) {
          console.error("Could not read response:", textError)
        }
      }

      console.error(`API error (${response.status}):`, errorMessage)

      toast({
        variant: "destructive",
        title: `Error ${response.status}`,
        description: errorMessage,
      })

      // Throw an error with the error message for better error handling
      const error = new Error(errorMessage)
      ;(error as any).statusCode = response.status
      ;(error as any).data = errorData
      throw error
    }

    return response.json()
  } catch (error) {
    console.error("API request error:", error)

    const message = error instanceof Error ? error.message : "Network error"

    // Only show toast if it's not already handled above (from the response.ok check)
    if (!(error instanceof Error && (error as any).statusCode)) {
      toast({
        variant: "destructive",
        title: "API Error",
        description: message,
      })
    }

    throw error
  }
}

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
}

// Products API
export const productsAPI = {
  getAll: (status = "all") => apiRequest(`/products?status=${status}`),

  add: (product: any) =>
    apiRequest("/products", {
      method: "POST",
      body: JSON.stringify(product),
    }),

  update: (id: string, product: any) =>
    apiRequest(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(product),
    }),

  delete: (id: string) =>
    apiRequest(`/products/${id}`, {
      method: "DELETE",
    }),

  toggleStatus: (id: string, status: string) =>
    apiRequest(`/products/${id}/toggle-status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  updateQuantity: (id: string, quantity: number) =>
    apiRequest(`/products/${id}/quantity`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    }),
}

// Categories API
export const categoriesAPI = {
  getAll: () => apiRequest("/categories"),

  add: (category: { name: string; subcategories: string[] }) =>
    apiRequest("/categories", {
      method: "POST",
      body: JSON.stringify(category),
    }),

  delete: (id: string) =>
    apiRequest(`/categories/${id}`, {
      method: "DELETE",
    }),
}

// Customers API
export const customersAPI = {
  getAll: () => apiRequest("/customers"),

  add: (customer: any) =>
    apiRequest("/customers", {
      method: "POST",
      body: JSON.stringify(customer),
    }),

  update: (id: string, customer: any) =>
    apiRequest(`/customers/${id}`, {
      method: "PUT",
      body: JSON.stringify(customer),
    }),

  delete: (id: string) =>
    apiRequest(`/customers/${id}`, {
      method: "DELETE",
    }),
}

// Orders API
export const ordersAPI = {
  getAll: () => apiRequest("/orders"),

  getById: (id: string) => apiRequest(`/orders/${id}`),

  create: (order: any) =>
    apiRequest("/orders", {
      method: "POST",
      body: JSON.stringify(order),
    }),
}

// Purchases API
export const purchasesAPI = {
  getAll: () => apiRequest("/purchases"),

  create: (purchase: any) =>
    apiRequest("/purchases", {
      method: "POST",
      body: JSON.stringify(purchase),
    }),

  updateStatus: (id: string, status: string) =>
    apiRequest(`/purchases/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
}

// Reports API
export const reportsAPI = {
  getSales: (startDate?: string, endDate?: string) => {
    let query = ""
    if (startDate && endDate) {
      query = `?start_date=${startDate}&end_date=${endDate}`
    }
    return apiRequest(`/reports/sales${query}`)
  },

  getProductPerformance: (startDate?: string, endDate?: string) => {
    let query = ""
    if (startDate && endDate) {
      query = `?start_date=${startDate}&end_date=${endDate}`
    }
    return apiRequest(`/reports/products${query}`)
  },

  getCategoryAnalysis: (startDate?: string, endDate?: string) => {
    let query = ""
    if (startDate && endDate) {
      query = `?start_date=${startDate}&end_date=${endDate}`
    }
    return apiRequest(`/reports/categories${query}`)
  },

  // Add these new methods
  getReportData: (startDate?: string, endDate?: string) => {
    let query = ""
    if (startDate && endDate) {
      query = `?start_date=${startDate}&end_date=${endDate}`
    }
    return apiRequest(`/reports/sales-data${query}`)
  },

  generatePDF: (reportType: string, startDate?: string, endDate?: string) => {
    let query = `?report_type=${reportType}`
    if (startDate && endDate) {
      query += `&start_date=${startDate}&end_date=${endDate}`
    }
    return apiRequest(`/reports/generate-pdf${query}`)
  },
}

// Settings API
export const settingsAPI = {
  getAll: () => apiRequest("/settings"),

  update: (settings: any) =>
    apiRequest("/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    }),
}

// Users API
export const usersAPI = {
  getAll: () => apiRequest("/users"),

  add: (user: any) =>
    apiRequest("/users", {
      method: "POST",
      body: JSON.stringify(user),
    }),

  delete: (id: string) =>
    apiRequest(`/users/${id}`, {
      method: "DELETE",
    }),
}

// Dashboard API
export const dashboardAPI = {
  getSummary: (timeFilter: string) => apiRequest(`/dashboard/summary?timeFilter=${timeFilter}`),

  getSalesChart: (timeFilter: string) => apiRequest(`/dashboard/sales-chart?timeFilter=${timeFilter}`),

  getTopProducts: () => apiRequest("/dashboard/top-products"),

  getLowStock: () => apiRequest("/dashboard/low-stock"),
}
