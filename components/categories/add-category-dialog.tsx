"use client"

import type React from "react"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/use-toast"
import { X, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const formSchema = z.object({
  name: z.string().min(2, { message: "Category name must be at least 2 characters" }),
})

export function AddCategoryDialog({
  open,
  onOpenChange,
  onAddCategory,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddCategory: (category: { name: string; subcategories: string[] }) => void
}) {
  const { toast } = useToast()
  const [subcategories, setSubcategories] = useState<string[]>([])
  const [subcategoryInput, setSubcategoryInput] = useState("")

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  })

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    onAddCategory({
      name: values.name,
      subcategories: subcategories,
    })

    toast({
      title: "Category added",
      description: `${values.name} has been added to categories`,
    })

    // Reset form
    form.reset()
    setSubcategories([])
    onOpenChange(false)
  }

  const handleAddSubcategory = (e: React.FormEvent) => {
    e.preventDefault()
    if (subcategoryInput.trim() !== "" && !subcategories.includes(subcategoryInput.trim())) {
      setSubcategories([...subcategories, subcategoryInput.trim()])
      setSubcategoryInput("")
    }
  }

  const handleRemoveSubcategory = (subcategory: string) => {
    setSubcategories(subcategories.filter((item) => item !== subcategory))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Category</DialogTitle>
          <DialogDescription>Create a new product category and add subcategories</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Men, Women, Kids" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>Subcategories</FormLabel>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., T-Shirts, Pants"
                  value={subcategoryInput}
                  onChange={(e) => setSubcategoryInput(e.target.value)}
                />
                <Button type="button" onClick={handleAddSubcategory}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 mt-2">
                {subcategories.map((subcategory) => (
                  <Badge key={subcategory} variant="secondary" className="px-2 py-1">
                    {subcategory}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 ml-1 p-0"
                      onClick={() => handleRemoveSubcategory(subcategory)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
                {subcategories.length === 0 && (
                  <p className="text-sm text-muted-foreground">No subcategories added yet</p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Category</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
