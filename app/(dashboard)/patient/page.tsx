"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Calendar, Clock, User, Phone, Mail, MapPin } from "lucide-react"
import { AppointmentCard } from "@/components/AppointmentCard"
import { AppointmentForm } from "@/components/AppointmentForm"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { EmptyState } from "@/components/EmptyState"
import { useAuth } from "@/components/AuthProvider"
import { fetchAppointmentsWithDetails, fetchPatient, updateAppointment } from "@/lib/mockApi"
import type { Appointment, Patient } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export default function PatientDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [appointments, setAppointments] = useState<any[]>([])
  const [patient, setPatient] = useState<Patient | null>(null)
  const [loading, setLoading] = useState(true)
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false)

  useEffect(() => {
    if (user?.id) {
      loadPatientData()
    }
  }, [user?.id])

  const loadPatientData = async () => {
    if (!user?.id) return

    setLoading(true)
    try {
      const [patientData, appointmentData] = await Promise.all([
        fetchPatient(user.id),
        fetchAppointmentsWithDetails({ patientId: user.id }),
      ])

      setPatient(patientData)
      setAppointments(appointmentData)
    } catch (error) {
      console.error("Failed to load patient data:", error)
      toast({
        title: "Error",
        description: "Failed to load your information. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAppointmentBooked = (newAppointment: Appointment) => {
    toast({
      title: "Appointment Booked",
      description: "Your appointment has been successfully scheduled.",
    })
    setBookingDialogOpen(false)
    loadPatientData() // Refresh the appointments list
  }

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      await updateAppointment(appointmentId, { status: "cancelled" })
      toast({
        title: "Appointment Cancelled",
        description: "Your appointment has been cancelled.",
      })
      loadPatientData()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel appointment. Please try again.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" text="Loading your dashboard..." />
      </div>
    )
  }

  const upcomingAppointments = appointments.filter((apt) => {
    const appointmentDate = new Date(apt.date + "T" + apt.time)
    return appointmentDate > new Date() && apt.status === "booked"
  })

  const pastAppointments = appointments.filter((apt) => {
    const appointmentDate = new Date(apt.date + "T" + apt.time)
    return appointmentDate <= new Date() || apt.status !== "booked"
  })

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome back, {patient?.name || user?.name}</h2>
          <p className="text-muted-foreground mt-1">Manage your appointments and health information</p>
        </div>
        <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Book Appointment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Book New Appointment</DialogTitle>
            </DialogHeader>
            {user?.id && (
              <AppointmentForm
                patientId={user.id}
                onSuccess={handleAppointmentBooked}
                onCancel={() => setBookingDialogOpen(false)}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Patient Profile Card */}
      {patient && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Patient Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Name:</span>
                  <span>{patient.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Email:</span>
                  <span>{patient.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Phone:</span>
                  <span>{patient.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Date of Birth:</span>
                  <span>{new Date(patient.dateOfBirth).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <span className="font-medium">Address:</span>
                    <p className="text-muted-foreground">{patient.address}</p>
                  </div>
                </div>
                <div className="text-sm">
                  <span className="font-medium">Emergency Contact:</span>
                  <p className="text-muted-foreground">
                    {patient.emergencyContact.name} ({patient.emergencyContact.relationship})
                  </p>
                  <p className="text-muted-foreground">{patient.emergencyContact.phone}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 rounded-full p-3">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{upcomingAppointments.length}</p>
                <p className="text-sm text-muted-foreground">Upcoming Appointments</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-green-100 rounded-full p-3">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{appointments.filter((a) => a.status === "completed").length}</p>
                <p className="text-sm text-muted-foreground">Completed Visits</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 rounded-full p-3">
                <User className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{new Set(appointments.map((a) => a.doctorId)).size}</p>
                <p className="text-sm text-muted-foreground">Doctors Consulted</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Appointments Tabs */}
      <Tabs defaultValue="upcoming" className="space-y-4">
        <TabsList>
          <TabsTrigger value="upcoming" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Upcoming ({upcomingAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="past" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Past ({pastAppointments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          {upcomingAppointments.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No Upcoming Appointments"
              description="You don't have any upcoming appointments. Book one to get started with your healthcare journey."
              action={{
                label: "Book Appointment",
                onClick: () => setBookingDialogOpen(true),
              }}
            />
          ) : (
            <div className="grid gap-4">
              {upcomingAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  doctor={appointment.doctor}
                  hospital={appointment.hospital}
                  showDoctorInfo={true}
                  onStatusChange={(id, status) => {
                    if (status === "cancelled") {
                      handleCancelAppointment(id)
                    }
                  }}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4">
          {pastAppointments.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No Past Appointments"
              description="Your appointment history will appear here once you've had some visits."
            />
          ) : (
            <div className="grid gap-4">
              {pastAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  doctor={appointment.doctor}
                  hospital={appointment.hospital}
                  showDoctorInfo={true}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Next Appointment Reminder */}
      {upcomingAppointments.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 rounded-full p-2">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 mb-1">Next Appointment Reminder</h3>
                <p className="text-blue-700 text-sm mb-3">
                  You have an appointment with Dr. {upcomingAppointments[0].doctor?.name} on{" "}
                  {new Date(upcomingAppointments[0].date).toLocaleDateString()} at {upcomingAppointments[0].time}
                </p>
                <Badge className="bg-blue-100 text-blue-800 border-blue-200">{upcomingAppointments[0].reason}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
