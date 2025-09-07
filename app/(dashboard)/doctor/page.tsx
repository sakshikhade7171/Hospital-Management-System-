"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Calendar, Clock, User, Phone, Mail, Stethoscope, CheckCircle, AlertCircle } from "lucide-react"
import { AppointmentCard } from "@/components/AppointmentCard"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { EmptyState } from "@/components/EmptyState"
import { StatsCard } from "@/components/StatsCard"
import { useAuth } from "@/components/AuthProvider"
import { fetchAppointmentsWithDetails, fetchDoctor, updateAppointment } from "@/lib/mockApi"
import type { Doctor } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export default function DoctorDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [appointments, setAppointments] = useState<any[]>([])
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null)
  const [notesDialogOpen, setNotesDialogOpen] = useState(false)
  const [appointmentNotes, setAppointmentNotes] = useState("")

  useEffect(() => {
    if (user?.id) {
      loadDoctorData()
    }
  }, [user?.id])

  const loadDoctorData = async () => {
    if (!user?.id) return

    setLoading(true)
    try {
      const [doctorData, appointmentData] = await Promise.all([
        fetchDoctor(user.id),
        fetchAppointmentsWithDetails({ doctorId: user.id }),
      ])

      setDoctor(doctorData)
      setAppointments(appointmentData)
    } catch (error) {
      console.error("Failed to load doctor data:", error)
      toast({
        title: "Error",
        description: "Failed to load your information. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (appointmentId: string, status: "completed" | "cancelled") => {
    try {
      await updateAppointment(appointmentId, { status })
      toast({
        title: "Appointment Updated",
        description: `Appointment has been marked as ${status}.`,
      })
      loadDoctorData()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update appointment. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleAddNotes = (appointment: any) => {
    setSelectedAppointment(appointment)
    setAppointmentNotes(appointment.notes || "")
    setNotesDialogOpen(true)
  }

  const handleSaveNotes = async () => {
    if (!selectedAppointment) return

    try {
      await updateAppointment(selectedAppointment.id, { notes: appointmentNotes })
      toast({
        title: "Notes Saved",
        description: "Appointment notes have been updated.",
      })
      setNotesDialogOpen(false)
      loadDoctorData()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save notes. Please try again.",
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

  const today = new Date().toISOString().split("T")[0]
  const todayAppointments = appointments.filter((apt) => apt.date === today)
  const upcomingAppointments = appointments.filter((apt) => {
    const appointmentDate = new Date(apt.date + "T" + apt.time)
    return appointmentDate > new Date() && apt.status === "booked"
  })
  const completedAppointments = appointments.filter((apt) => apt.status === "completed")
  const pendingAppointments = appointments.filter((apt) => {
    const appointmentDate = new Date(apt.date + "T" + apt.time)
    return appointmentDate <= new Date() && apt.status === "booked"
  })

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome, Dr. {doctor?.name || user?.name}</h2>
          <p className="text-muted-foreground mt-1">
            {doctor?.specialization} • Manage your appointments and patient care
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            {todayAppointments.length} appointments today
          </Badge>
        </div>
      </div>

      {/* Doctor Profile Card */}
      {doctor && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5" />
              Doctor Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Name:</span>
                  <span>Dr. {doctor.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Stethoscope className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Specialization:</span>
                  <span>{doctor.specialization}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Email:</span>
                  <span>{doctor.email}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Phone:</span>
                  <span>{doctor.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Available Hours:</span>
                  <span>
                    {doctor.availableHours.start} - {doctor.availableHours.end}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <StatsCard
          title="Today's Appointments"
          value={todayAppointments.length}
          description="Scheduled for today"
          icon={Calendar}
        />
        <StatsCard
          title="Upcoming"
          value={upcomingAppointments.length}
          description="Future appointments"
          icon={Clock}
        />
        <StatsCard title="Completed" value={completedAppointments.length} description="This month" icon={CheckCircle} />
        <StatsCard
          title="Pending Review"
          value={pendingAppointments.length}
          description="Need status update"
          icon={AlertCircle}
        />
      </div>

      {/* Appointments Tabs */}
      <Tabs defaultValue="today" className="space-y-4">
        <TabsList>
          <TabsTrigger value="today" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Today ({todayAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Upcoming ({upcomingAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            Pending ({pendingAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Completed ({completedAppointments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-4">
          {todayAppointments.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No Appointments Today"
              description="You don't have any appointments scheduled for today. Enjoy your free time!"
            />
          ) : (
            <div className="grid gap-4">
              {todayAppointments
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    patient={appointment.patient}
                    hospital={appointment.hospital}
                    showPatientInfo={true}
                    onStatusChange={handleStatusChange}
                    onEdit={() => handleAddNotes(appointment)}
                  />
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4">
          {upcomingAppointments.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No Upcoming Appointments"
              description="You don't have any upcoming appointments scheduled."
            />
          ) : (
            <div className="grid gap-4">
              {upcomingAppointments
                .sort((a, b) => new Date(a.date + "T" + a.time).getTime() - new Date(b.date + "T" + b.time).getTime())
                .map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    patient={appointment.patient}
                    hospital={appointment.hospital}
                    showPatientInfo={true}
                    onStatusChange={handleStatusChange}
                    onEdit={() => handleAddNotes(appointment)}
                  />
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {pendingAppointments.length === 0 ? (
            <EmptyState
              icon={CheckCircle}
              title="No Pending Appointments"
              description="All your appointments are up to date. Great job!"
            />
          ) : (
            <div className="space-y-4">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-orange-800 mb-2">
                  <AlertCircle className="h-5 w-5" />
                  <span className="font-medium">Action Required</span>
                </div>
                <p className="text-orange-700 text-sm">
                  These appointments have passed their scheduled time and need status updates.
                </p>
              </div>
              <div className="grid gap-4">
                {pendingAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    patient={appointment.patient}
                    hospital={appointment.hospital}
                    showPatientInfo={true}
                    onStatusChange={handleStatusChange}
                    onEdit={() => handleAddNotes(appointment)}
                  />
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedAppointments.length === 0 ? (
            <EmptyState
              icon={CheckCircle}
              title="No Completed Appointments"
              description="Completed appointments will appear here once you mark them as done."
            />
          ) : (
            <div className="grid gap-4">
              {completedAppointments
                .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                .map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    patient={appointment.patient}
                    hospital={appointment.hospital}
                    showPatientInfo={true}
                    onEdit={() => handleAddNotes(appointment)}
                  />
                ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Notes Dialog */}
      <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedAppointment && (
                <>
                  Appointment Notes - {selectedAppointment.patient?.name}
                  <div className="text-sm font-normal text-muted-foreground mt-1">
                    {new Date(selectedAppointment.date).toLocaleDateString()} at {selectedAppointment.time}
                  </div>
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedAppointment && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Appointment Details</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Patient:</span> {selectedAppointment.patient?.name}
                  </div>
                  <div>
                    <span className="font-medium">Phone:</span> {selectedAppointment.patient?.phone}
                  </div>
                  <div className="col-span-2">
                    <span className="font-medium">Reason:</span> {selectedAppointment.reason}
                  </div>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="notes">Clinical Notes</Label>
              <Textarea
                id="notes"
                placeholder="Add your clinical notes, observations, treatment plan, or follow-up instructions..."
                value={appointmentNotes}
                onChange={(e) => setAppointmentNotes(e.target.value)}
                className="min-h-[150px]"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button onClick={handleSaveNotes} className="flex-1">
                Save Notes
              </Button>
              <Button variant="outline" onClick={() => setNotesDialogOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Today's Schedule Summary */}
      {todayAppointments.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 rounded-full p-2">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 mb-1">Today's Schedule</h3>
                <p className="text-blue-700 text-sm mb-3">
                  You have {todayAppointments.length} appointment{todayAppointments.length !== 1 ? "s" : ""} scheduled
                  for today
                </p>
                <div className="space-y-1">
                  {todayAppointments
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .slice(0, 3)
                    .map((apt) => (
                      <div key={apt.id} className="text-sm text-blue-700">
                        {apt.time} - {apt.patient?.name} ({apt.reason})
                      </div>
                    ))}
                  {todayAppointments.length > 3 && (
                    <div className="text-sm text-blue-600">+{todayAppointments.length - 3} more appointments</div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
