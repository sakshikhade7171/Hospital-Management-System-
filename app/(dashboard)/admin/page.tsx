"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Hospital,
  Users,
  Calendar,
  Activity,
  TrendingUp,
  Eye,
  Trash2,
  MoreVertical,
  UserCheck,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { StatsCard } from "@/components/StatsCard"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { useAuth } from "@/components/AuthProvider"
import {
  fetchSystemStats,
  fetchAppointmentsWithDetails,
  fetchHospitals,
  fetchDoctors,
  fetchPatients,
  deleteAppointment,
  resetMockData,
} from "@/lib/mockApi"
import type { SystemStats } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export default function AdminDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [appointments, setAppointments] = useState<any[]>([])
  const [hospitals, setHospitals] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [appointmentToDelete, setAppointmentToDelete] = useState<string | null>(null)

  useEffect(() => {
    loadAdminData()
  }, [])

  const loadAdminData = async () => {
    setLoading(true)
    try {
      const [systemStats, appointmentData, hospitalData, doctorData, patientData] = await Promise.all([
        fetchSystemStats(),
        fetchAppointmentsWithDetails(),
        fetchHospitals(),
        fetchDoctors(),
        fetchPatients(),
      ])

      setStats(systemStats)
      setAppointments(appointmentData)
      setHospitals(hospitalData)
      setDoctors(doctorData)
      setPatients(patientData)
    } catch (error) {
      console.error("Failed to load admin data:", error)
      toast({
        title: "Error",
        description: "Failed to load system data. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleViewAppointment = (appointment: any) => {
    setSelectedAppointment(appointment)
    setViewDialogOpen(true)
  }

  const handleDeleteClick = (appointmentId: string) => {
    setAppointmentToDelete(appointmentId)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!appointmentToDelete) return

    try {
      await deleteAppointment(appointmentToDelete)
      toast({
        title: "Appointment Deleted",
        description: "The appointment has been successfully deleted.",
      })
      setDeleteDialogOpen(false)
      setAppointmentToDelete(null)
      loadAdminData()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete appointment. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleResetSystem = async () => {
    try {
      resetMockData()
      toast({
        title: "System Reset",
        description: "All data has been reset to initial state.",
      })
      // Reload the page to reflect changes
      window.location.reload()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reset system. Please try again.",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "booked":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Booked</Badge>
      case "completed":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Completed</Badge>
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800 border-red-200">Cancelled</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" text="Loading admin dashboard..." />
      </div>
    )
  }

  const recentAppointments = appointments
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">System Administration</h2>
          <p className="text-muted-foreground mt-1">Monitor and manage the hospital management system</p>
        </div>
        <Button onClick={handleResetSystem} variant="outline" className="bg-transparent">
          <RefreshCw className="h-4 w-4 mr-2" />
          Reset System Data
        </Button>
      </div>

      {/* System Stats */}
      {stats && (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Hospitals"
            value={stats.totalHospitals}
            description="Registered facilities"
            icon={Hospital}
          />
          <StatsCard
            title="Total Doctors"
            value={stats.totalDoctors}
            description="Active practitioners"
            icon={UserCheck}
          />
          <StatsCard
            title="Total Patients"
            value={stats.totalPatients}
            description="Registered patients"
            icon={Users}
          />
          <StatsCard
            title="Total Appointments"
            value={stats.totalAppointments}
            description="All time bookings"
            icon={Calendar}
          />
        </div>
      )}

      {/* Appointment Status Overview */}
      {stats && (
        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 rounded-full p-3">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.appointmentsByStatus.booked}</p>
                  <p className="text-sm text-muted-foreground">Booked Appointments</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-green-100 rounded-full p-3">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.appointmentsByStatus.completed}</p>
                  <p className="text-sm text-muted-foreground">Completed Appointments</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-red-100 rounded-full p-3">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.appointmentsByStatus.cancelled}</p>
                  <p className="text-sm text-muted-foreground">Cancelled Appointments</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Management Tabs */}
      <Tabs defaultValue="appointments" className="space-y-4">
        <TabsList>
          <TabsTrigger value="appointments" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Appointments ({appointments.length})
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Users ({doctors.length + patients.length})
          </TabsTrigger>
          <TabsTrigger value="system" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            System Overview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appointments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentAppointments.map((appointment) => (
                      <TableRow key={appointment.id}>
                        <TableCell className="font-medium">{appointment.patient?.name || "Unknown"}</TableCell>
                        <TableCell>Dr. {appointment.doctor?.name || "Unknown"}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{new Date(appointment.date).toLocaleDateString()}</div>
                            <div className="text-muted-foreground">{appointment.time}</div>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(appointment.status)}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{appointment.reason}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewAppointment(appointment)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteClick(appointment.id)}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Doctors */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  Doctors ({doctors.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {doctors.map((doctor) => (
                    <div key={doctor.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">Dr. {doctor.name}</div>
                        <div className="text-sm text-muted-foreground">{doctor.specialization}</div>
                        <div className="text-xs text-muted-foreground">{doctor.email}</div>
                      </div>
                      <Badge variant="outline">Active</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Patients */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Patients ({patients.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {patients.map((patient) => (
                    <div key={patient.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{patient.name}</div>
                        <div className="text-sm text-muted-foreground">
                          DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-muted-foreground">{patient.email}</div>
                      </div>
                      <Badge variant="outline">Active</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            {/* System Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  System Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">System Status:</span>
                    <Badge className="ml-2 bg-green-100 text-green-800 border-green-200">Online</Badge>
                  </div>
                  <div>
                    <span className="font-medium">Data Storage:</span>
                    <span className="ml-2 text-muted-foreground">localStorage</span>
                  </div>
                  <div>
                    <span className="font-medium">Last Reset:</span>
                    <span className="ml-2 text-muted-foreground">System startup</span>
                  </div>
                  <div>
                    <span className="font-medium">Environment:</span>
                    <span className="ml-2 text-muted-foreground">Demo Mode</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Hospitals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hospital className="h-5 w-5" />
                  Hospitals ({hospitals.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {hospitals.map((hospital) => (
                    <div key={hospital.id} className="p-3 border rounded-lg">
                      <div className="font-medium">{hospital.name}</div>
                      <div className="text-sm text-muted-foreground">{hospital.address}</div>
                      <div className="text-xs text-muted-foreground">{hospital.phone}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <Button
                  onClick={handleResetSystem}
                  variant="outline"
                  className="h-auto p-4 flex-col gap-2 bg-transparent"
                >
                  <RefreshCw className="h-6 w-6" />
                  <span>Reset Demo Data</span>
                  <span className="text-xs text-muted-foreground">Restore initial state</span>
                </Button>
                <Button variant="outline" className="h-auto p-4 flex-col gap-2 bg-transparent" disabled>
                  <TrendingUp className="h-6 w-6" />
                  <span>Generate Report</span>
                  <span className="text-xs text-muted-foreground">Coming soon</span>
                </Button>
                <Button variant="outline" className="h-auto p-4 flex-col gap-2 bg-transparent" disabled>
                  <Activity className="h-6 w-6" />
                  <span>System Health</span>
                  <span className="text-xs text-muted-foreground">Coming soon</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Appointment Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Patient Information</h4>
                  <div className="space-y-1 text-sm">
                    <div>
                      <span className="font-medium">Name:</span> {selectedAppointment.patient?.name}
                    </div>
                    <div>
                      <span className="font-medium">Email:</span> {selectedAppointment.patient?.email}
                    </div>
                    <div>
                      <span className="font-medium">Phone:</span> {selectedAppointment.patient?.phone}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Doctor Information</h4>
                  <div className="space-y-1 text-sm">
                    <div>
                      <span className="font-medium">Name:</span> Dr. {selectedAppointment.doctor?.name}
                    </div>
                    <div>
                      <span className="font-medium">Specialization:</span> {selectedAppointment.doctor?.specialization}
                    </div>
                    <div>
                      <span className="font-medium">Email:</span> {selectedAppointment.doctor?.email}
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-2">Appointment Details</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Date:</span> {new Date(selectedAppointment.date).toLocaleDateString()}
                  </div>
                  <div>
                    <span className="font-medium">Time:</span> {selectedAppointment.time}
                  </div>
                  <div>
                    <span className="font-medium">Status:</span> {getStatusBadge(selectedAppointment.status)}
                  </div>
                  <div>
                    <span className="font-medium">Hospital:</span> {selectedAppointment.hospital?.name}
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-2">Reason for Visit</h4>
                <p className="text-sm text-muted-foreground">{selectedAppointment.reason}</p>
              </div>
              {selectedAppointment.notes && (
                <div>
                  <h4 className="font-medium mb-2">Clinical Notes</h4>
                  <p className="text-sm text-muted-foreground">{selectedAppointment.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Appointment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this appointment? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
