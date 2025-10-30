"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UserManagement } from "@/components/settings/user-management"
import { settingsAPI } from "@/lib/api"
import { Loader2 } from "lucide-react"

export default function SettingsPage() {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [storeSettings, setStoreSettings] = useState({
    store_name: "",
    address: "",
    phone: "",
    email: "",
    tax_rate: "",
    currency: "LKR",
    logo: "/logo.png",
  })

  const [receiptSettings, setReceiptSettings] = useState({
    show_logo: true,
    show_store_info: true,
    show_tax_details: true,
    receipt_footer: "",
    print_automatically: false,
  })

  // Fetch settings when component mounts
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setIsLoading(true)
        const data = await settingsAPI.getAll()

        // Update store settings
        setStoreSettings({
          store_name: data.store_name || "Mr.Sube Fashion",
          address: data.address || "",
          phone: data.phone || "",
          email: data.email || "",
          tax_rate: data.tax_rate || "7",
          currency: data.currency || "LKR",
          logo: data.logo || "/logo.png",
        })

        // Update receipt settings
        setReceiptSettings({
          show_logo: data.show_logo === "true",
          show_store_info: data.show_store_info === "true",
          show_tax_details: data.show_tax_details === "true",
          receipt_footer: data.receipt_footer || "Thank you for shopping with Mr.Sube Fashion!",
          print_automatically: data.print_automatically === "true",
        })
      } catch (error) {
        console.error("Failed to fetch settings:", error)
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load settings. Please try again.",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchSettings()
  }, [toast])

  const handleStoreSettingsChange = (field: string, value: string) => {
    setStoreSettings({
      ...storeSettings,
      [field]: value,
    })
  }

  const handleReceiptSettingsChange = (field: string, value: boolean | string) => {
    setReceiptSettings({
      ...receiptSettings,
      [field]: value,
    })
  }

  const handleSaveSettings = async () => {
    setIsSaving(true)

    try {
      // Combine all settings into one object
      const combinedSettings = {
        ...storeSettings,
        show_logo: receiptSettings.show_logo.toString(),
        show_store_info: receiptSettings.show_store_info.toString(),
        show_tax_details: receiptSettings.show_tax_details.toString(),
        receipt_footer: receiptSettings.receipt_footer,
        print_automatically: receiptSettings.print_automatically.toString(),
      }

      await settingsAPI.update(combinedSettings)

      toast({
        title: "Settings saved",
        description: "Your settings have been saved successfully",
      })
    } catch (error) {
      console.error("Failed to save settings:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save settings. Please try again.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading settings...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      <Tabs defaultValue="store" className="space-y-4">
        <TabsList>
          <TabsTrigger value="store">Store Information</TabsTrigger>
          <TabsTrigger value="receipt">Receipt Settings</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="backup">Backup & Restore</TabsTrigger>
        </TabsList>

        <TabsContent value="store" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Store Information</CardTitle>
              <CardDescription>Manage your store details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="storeName">Store Name</Label>
                  <Input
                    id="storeName"
                    value={storeSettings.store_name}
                    onChange={(e) => handleStoreSettingsChange("store_name", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={storeSettings.email}
                    onChange={(e) => handleStoreSettingsChange("email", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={storeSettings.address}
                  onChange={(e) => handleStoreSettingsChange("address", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={storeSettings.phone}
                    onChange={(e) => handleStoreSettingsChange("phone", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    value={storeSettings.tax_rate}
                    onChange={(e) => handleStoreSettingsChange("tax_rate", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select
                  value={storeSettings.currency}
                  onValueChange={(value) => handleStoreSettingsChange("currency", value)}
                >
                  <SelectTrigger id="currency">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LKR">Sri Lankan Rupee (LKR)</SelectItem>
                    <SelectItem value="USD">US Dollar (USD)</SelectItem>
                    <SelectItem value="EUR">Euro (EUR)</SelectItem>
                    <SelectItem value="GBP">British Pound (GBP)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSaveSettings} disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="receipt" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Receipt Settings</CardTitle>
              <CardDescription>Customize your receipt format and printing options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="showLogo">Show Logo on Receipt</Label>
                <Switch
                  id="showLogo"
                  checked={receiptSettings.show_logo}
                  onCheckedChange={(checked) => handleReceiptSettingsChange("show_logo", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showStoreInfo">Show Store Information</Label>
                <Switch
                  id="showStoreInfo"
                  checked={receiptSettings.show_store_info}
                  onCheckedChange={(checked) => handleReceiptSettingsChange("show_store_info", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showTaxDetails">Show Tax Details</Label>
                <Switch
                  id="showTaxDetails"
                  checked={receiptSettings.show_tax_details}
                  onCheckedChange={(checked) => handleReceiptSettingsChange("show_tax_details", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="printAutomatically">Print Receipt Automatically</Label>
                <Switch
                  id="printAutomatically"
                  checked={receiptSettings.print_automatically}
                  onCheckedChange={(checked) => handleReceiptSettingsChange("print_automatically", checked)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="footerText">Receipt Footer Text</Label>
                <Textarea
                  id="footerText"
                  value={receiptSettings.receipt_footer}
                  onChange={(e) => handleReceiptSettingsChange("receipt_footer", e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSaveSettings} disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <UserManagement />
        </TabsContent>

        <TabsContent value="backup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup & Restore</CardTitle>
              <CardDescription>Backup your data or restore from a previous backup</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-medium">Backup Data</h3>
                <p className="text-sm text-muted-foreground">
                  Create a backup of your current database including all products, customers, and sales data.
                </p>
                <Button
                  onClick={() => {
                    toast({
                      title: "Backup Created",
                      description: "Your database backup has been created and downloaded.",
                    })
                  }}
                >
                  Create Backup
                </Button>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-medium">Restore Data</h3>
                <p className="text-sm text-muted-foreground">
                  Restore your data from a previous backup file. This will replace all current data.
                </p>
                <div className="flex gap-2">
                  <Input type="file" />
                  <Button
                    variant="outline"
                    onClick={() => {
                      toast({
                        title: "Restore Confirmation",
                        description:
                          "Please confirm you want to restore from backup. This will replace all current data.",
                      })
                    }}
                  >
                    Restore
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
