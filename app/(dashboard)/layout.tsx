"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Menu, X, Hospital, LogOut, User, RefreshCw } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/components/AuthProvider"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { resetMockData } from "@/lib/mockApi"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const handleResetData = () => {
    resetMockData()
    window.location.reload()
  }

  const getNavigationForRole = () => {
    if (!user) return []

    const baseNavigation = [{ name: "Dashboard", href: `/${user.role}`, current: pathname === `/${user.role}` }]

    // Add role-specific navigation items
    switch (user.role) {
      case "admin":
        return [
          ...baseNavigation,
          { name: "All Appointments", href: "/admin/appointments", current: pathname === "/admin/appointments" },
          { name: "Manage Users", href: "/admin/users", current: pathname === "/admin/users" },
        ]
      default:
        return baseNavigation
    }
  }

  const navigation = getNavigationForRole()

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "patient":
        return "bg-green-100 text-green-800 border-green-200"
      case "doctor":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "admin":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <ProtectedRoute allowedRoles={["patient", "doctor", "admin"]}>
      <div className="min-h-screen bg-gray-50">
        {/* Mobile sidebar */}
        <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? "block" : "hidden"}`}>
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white">
            <div className="flex h-16 items-center justify-between px-4 border-b">
              <div className="flex items-center">
                <Hospital className="h-8 w-8 text-blue-600" />
                <span className="ml-2 text-lg font-semibold">HMS</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>

            {user && (
              <div className="px-4 py-3 border-b bg-gray-50">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{user.name}</span>
                </div>
                <Badge className={`mt-1 ${getRoleBadgeColor(user.role)}`} variant="outline">
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </Badge>
              </div>
            )}

            <nav className="flex-1 px-4 py-4 space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block px-3 py-2 rounded-md text-sm font-medium ${
                    item.current ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t space-y-2">
              <Button variant="outline" className="w-full bg-transparent" onClick={handleResetData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset Demo Data
              </Button>
              <Button variant="outline" className="w-full bg-transparent" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Desktop sidebar */}
        <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
          <div className="flex flex-col flex-grow bg-white border-r">
            <div className="flex h-16 items-center px-4 border-b">
              <Hospital className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-lg font-semibold">Hospital Management</span>
            </div>

            {user && (
              <div className="px-4 py-3 border-b bg-gray-50">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{user.name}</span>
                </div>
                <Badge className={`mt-1 ${getRoleBadgeColor(user.role)}`} variant="outline">
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </Badge>
              </div>
            )}

            <nav className="flex-1 px-4 py-4 space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block px-3 py-2 rounded-md text-sm font-medium ${
                    item.current ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t space-y-2">
              <Button variant="outline" className="w-full bg-transparent" onClick={handleResetData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset Demo Data
              </Button>
              <Button variant="outline" className="w-full bg-transparent" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="lg:pl-64">
          {/* Top bar */}
          <div className="sticky top-0 z-40 flex h-16 items-center gap-x-4 border-b bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
            <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-6 w-6" />
            </Button>
            <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
              <div className="flex items-center gap-x-4 lg:gap-x-6">
                <h1 className="text-lg font-semibold text-gray-900">
                  {pathname === "/patient" && "Patient Dashboard"}
                  {pathname === "/doctor" && "Doctor Dashboard"}
                  {pathname === "/admin" && "Admin Dashboard"}
                </h1>
              </div>

              <div className="flex items-center gap-x-4 lg:gap-x-6 ml-auto">
                {user && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span className="hidden sm:inline">{user.name}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <div className="px-2 py-1.5 text-sm">
                        <div className="font-medium">{user.name}</div>
                        <div className="text-muted-foreground">{user.email}</div>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleResetData}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Reset Demo Data
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
          </div>

          {/* Page content */}
          <main className="py-6">
            <div className="px-4 sm:px-6 lg:px-8">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
