"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar"
import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { BarChart3, ShoppingBag, Users, ShoppingCart, FileText, Settings, LogOut, Package, Layers } from "lucide-react"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Check if user exists in localStorage
    const storedUser = localStorage.getItem("user")

    if (storedUser) {
      // User exists, use it
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        console.error("Error parsing user from localStorage:", error)
        createDefaultUser()
      }
    } else {
      createDefaultUser()
    }
  }, [])

  // Function to create default user
  const createDefaultUser = () => {
    const defaultUser = {
      id: "owner-1",
      email: "owner@mrsube.com",
      name: "Mr. Sube",
      role: "admin",
    }

    localStorage.setItem("token", "permanent_mock_token")
    localStorage.setItem("user", JSON.stringify(defaultUser))
    setUser(defaultUser)
  }

  const handleLogout = () => {
    // In this simplified version, logout just refreshes the page
    router.push("/")
  }

  // Show loading spinner until user is loaded
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: BarChart3 },
    { name: "Inventory", path: "/inventory", icon: Package },
    { name: "Categories", path: "/categories", icon: Layers },
    { name: "Checkout", path: "/checkout", icon: ShoppingCart },
    { name: "Customers", path: "/customers", icon: Users },
    { name: "Sales Reports", path: "/reports", icon: FileText },
    { name: "Purchases", path: "/purchases", icon: ShoppingBag },
    { name: "Settings", path: "/settings", icon: Settings },
  ]

  return (
    <SidebarProvider>
      <div className="flex h-screen">
        <Sidebar variant="sidebar" collapsible="icon">
          <SidebarHeader className="border-b">
            <div className="flex items-center justify-center p-2">
              <h1 className="text-xl font-bold text-primary">Mr.Sube Fashion</h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild isActive={pathname === item.path} tooltip={item.name}>
                    <a href={item.path}>
                      <item.icon />
                      <span>{item.name}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="border-t">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback>
                    {user.name ? user.name[0].toUpperCase() : user.email[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{user.name || user.email}</p>
                  <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between px-4 pb-4">
              <ModeToggle />
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <div className="flex h-16 items-center justify-between border-b px-6">
            <div className="flex items-center">
              <SidebarTrigger />
              <h2 className="ml-4 text-xl font-semibold capitalize">{pathname.split("/")[1] || "Dashboard"}</h2>
            </div>
            <div className="flex items-center space-x-4">{/* Additional header items could go here */}</div>
          </div>
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
