"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/components/ui/use-toast"
import { CreditCard, Banknote, QrCode, Printer, Check } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

export function PaymentDialog({
  open,
  onOpenChange,
  total,
  onComplete,
  generateReceipt,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  total: number
  onComplete: (paymentMethod: string) => Promise<string | null>
  generateReceipt: (orderNumber: string) => void
}) {
  const [paymentMethod, setPaymentMethod] = useState<"card" | "cash" | "qr">("card")
  const [amountPaid, setAmountPaid] = useState<string>(total.toFixed(2))
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()

  const handlePayment = async () => {
    setIsProcessing(true)

    try {
      // Process payment and get order number
      const orderNumber = await onComplete(paymentMethod)

      if (orderNumber) {
        // Generate and download receipt automatically
        generateReceipt(orderNumber)

        toast({
          title: "Payment successful",
          description: "Transaction has been completed and receipt downloaded",
        })
        onOpenChange(false)
      }
    } catch (error) {
      console.error("Payment error:", error)
      toast({
        variant: "destructive",
        title: "Payment failed",
        description: "There was an error processing your payment",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handlePrintReceipt = async () => {
    setIsProcessing(true)

    try {
      // Process payment and get order number
      const orderNumber = await onComplete(paymentMethod)

      if (orderNumber) {
        // Generate and download receipt
        generateReceipt(orderNumber)

        toast({
          title: "Receipt downloaded",
          description: "Transaction receipt has been generated and downloaded",
        })

        onOpenChange(false)
      }
    } catch (error) {
      console.error("Receipt generation error:", error)
      toast({
        variant: "destructive",
        title: "Receipt generation failed",
        description: "There was an error generating your receipt",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const calculateChange = () => {
    const paid = Number.parseFloat(amountPaid)
    return paid > total ? (paid - total).toFixed(2) : "0.00"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>Select payment method and complete the transaction</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="card" onValueChange={(value) => setPaymentMethod(value as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="card">
              <CreditCard className="mr-2 h-4 w-4" />
              Card
            </TabsTrigger>
            <TabsTrigger value="cash">
              <Banknote className="mr-2 h-4 w-4" />
              Cash
            </TabsTrigger>
            <TabsTrigger value="qr">
              <QrCode className="mr-2 h-4 w-4" />
              QR
            </TabsTrigger>
          </TabsList>

          <TabsContent value="card" className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="text-sm font-medium">Card Number</div>
              <Input placeholder="**** **** **** ****" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm font-medium">Expiry Date</div>
                <Input placeholder="MM/YY" />
              </div>
              <div className="space-y-2">
                <div className="text-sm font-medium">CVC</div>
                <Input placeholder="***" />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="cash" className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="text-sm font-medium">Amount Due</div>
              <div className="text-2xl font-bold">{formatCurrency(total)}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Amount Received</div>
              <Input type="number" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} />
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Change</div>
              <div className="text-xl font-semibold">{formatCurrency(Number.parseFloat(calculateChange()))}</div>
            </div>
          </TabsContent>

          <TabsContent value="qr" className="space-y-4 py-4">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="h-48 w-48 bg-muted flex items-center justify-center rounded-lg border">
                <QrCode className="h-32 w-32 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Scan this QR code with your mobile payment app to complete the transaction
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <Separator />

        <div className="flex justify-between items-center">
          <div className="text-lg font-medium">Total Amount</div>
          <div className="text-2xl font-bold">{formatCurrency(total)}</div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" className="sm:w-auto w-full" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="outline" className="sm:w-auto w-full" onClick={handlePrintReceipt} disabled={isProcessing}>
            <Printer className="mr-2 h-4 w-4" />
            Print Receipt
          </Button>
          <Button className="sm:w-auto w-full" onClick={handlePayment} disabled={isProcessing}>
            {isProcessing ? (
              <>Processing...</>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                Complete Payment
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
