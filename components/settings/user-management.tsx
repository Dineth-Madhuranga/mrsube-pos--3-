"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, User } from "lucide-react"
import { AddUserDialog } from "@/components/settings/add-user-dialog"
import { useToast } from "@/components/ui/use-toast"

// Mock data for users
const initialUsers = [
  {
    id: "1",
    name: "Admin User",
    email: "admin@mrsube.com",
    role: "admin",
    lastLogin: "2023-05-25 10:30",
  },
  {
    id: "2",
    name: "Cashier One",
    email: "cashier1@mrsube.com",
    role: "cashier",
    lastLogin: "2023-05-25 09:15",
  },
  {
    id: "3",
    name: "Cashier Two",
    email: "cashier2@mrsube.com",
    role: "cashier",
    lastLogin: "2023-05-24 17:45",
  },
]

export function UserManagement() {
  const [users, setUsers] = useState(initialUsers)
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)
  const { toast } = useToast()

  const handleAddUser = (newUser: { name: string; email: string; role: string; password: string }) => {
    const user = {
      id: (users.length + 1).toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      lastLogin: "Never",
    }
    setUsers([...users, user])
  }

  const handleDeleteUser = (id: string) => {
    if (id === "1") {
      toast({
        title: "Cannot delete admin",
        description: "The main administrator account cannot be deleted",
        variant: "destructive",
      })
      return
    }
    setUsers(users.filter((user) => user.id !== id))
    toast({
      title: "User deleted",
      description: "The user has been removed from the system",
    })
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>User Management</CardTitle>
            <CardDescription>Manage user accounts and permissions</CardDescription>
          </div>
          <Button onClick={() => setIsAddUserOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add User
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="font-medium">{user.name}</div>
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === "admin" ? "default" : "outline"}>
                      {user.role === "admin" ? "Administrator" : "Cashier"}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.lastLogin}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteUser(user.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AddUserDialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen} onAddUser={handleAddUser} />
    </>
  )
}
