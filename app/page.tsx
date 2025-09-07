"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Hospital, Users, Calendar, Shield } from "lucide-react"
import { useAuth } from "@/components/AuthProvider"

export default function HomePage() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      router.push(`/${user.role}`)
    }
  }, [user, router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <Hospital className="h-16 w-16 text-blue-600" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 text-balance">Hospital Management System</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto text-pretty">
            Streamline your healthcare operations with our comprehensive management platform. Manage appointments,
            patients, and staff all in one place.
          </p>

          <div className="mt-8">
            <Link href="/login">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Login to System
              </Button>
            </Link>
          </div>
        </div>

        {/* Dashboard Access Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <Users className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <CardTitle>Patient Portal</CardTitle>
              <CardDescription>
                Book appointments, view medical history, and manage your healthcare journey
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/login" className="w-full">
                <Button className="w-full bg-green-600 hover:bg-green-700">Access Patient Portal</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <Calendar className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <CardTitle>Doctor Portal</CardTitle>
              <CardDescription>Manage appointments, update patient records, and coordinate care</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/login" className="w-full">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">Access Doctor Portal</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <Shield className="h-12 w-12 text-purple-600 mx-auto mb-4" />
              <CardTitle>Admin Portal</CardTitle>
              <CardDescription>Oversee operations, manage staff, and monitor system performance</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/login" className="w-full">
                <Button className="w-full bg-purple-600 hover:bg-purple-700">Access Admin Portal</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Key Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <div className="p-6">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Appointment Management</h3>
              <p className="text-gray-600 text-sm">Easy scheduling and tracking</p>
            </div>
            <div className="p-6">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">Patient Records</h3>
              <p className="text-gray-600 text-sm">Comprehensive health tracking</p>
            </div>
            <div className="p-6">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Hospital className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">Multi-Hospital</h3>
              <p className="text-gray-600 text-sm">Manage multiple locations</p>
            </div>
            <div className="p-6">
              <div className="bg-orange-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="font-semibold mb-2">Secure & Compliant</h3>
              <p className="text-gray-600 text-sm">HIPAA compliant platform</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
