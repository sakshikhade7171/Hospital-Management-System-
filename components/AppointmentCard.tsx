"use client"

import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, User, MapPin, Phone, Mail, MoreVertical } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { Appointment, Doctor, Patient, Hospital } from "@/lib/types"

interface AppointmentCardProps {
  appointment: Appointment
  doctor?: Doctor | null
  patient?: Patient | null
  hospital?: Hospital | null
  onStatusChange?: (appointmentId: string, status: Appointment["status"]) => void
  onEdit?: (appointmentId: string) => void
  onDelete?: (appointmentId: string) => void
  showPatientInfo?: boolean
  showDoctorInfo?: boolean
  className?: string
}

const statusColors = {
  booked: "bg-blue-100 text-blue-800 border-blue-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
} as const

const statusLabels = {
  booked: "Booked",
  completed: "Completed",
  cancelled: "Cancelled",
} as const

export function AppointmentCard({
  appointment,
  doctor,
  patient,
  hospital,
  onStatusChange,
  onEdit,
  onDelete,
  showPatientInfo = false,
  showDoctorInfo = false,
  className,
}: AppointmentCardProps) {
  const appointmentDate = new Date(appointment.date + "T" + appointment.time)
  const isUpcoming = appointmentDate > new Date()
  const isPast = appointmentDate < new Date()

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">
              {showPatientInfo && patient && <span className="text-foreground">{patient.name}</span>}
              {showDoctorInfo && doctor && <span className="text-foreground">Dr. {doctor.name}</span>}
              {!showPatientInfo && !showDoctorInfo && <span className="text-foreground">Appointment</span>}
            </CardTitle>
            <Badge className={statusColors[appointment.status]} variant="outline">
              {statusLabels[appointment.status]}
            </Badge>
          </div>
          <CardAction>
            {(onStatusChange || onEdit || onDelete) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onEdit && (
                    <DropdownMenuItem onClick={() => onEdit(appointment.id)}>Edit Appointment</DropdownMenuItem>
                  )}
                  {onStatusChange && appointment.status === "booked" && (
                    <>
                      <DropdownMenuItem onClick={() => onStatusChange(appointment.id, "completed")}>
                        Mark as Completed
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onStatusChange(appointment.id, "cancelled")}>
                        Cancel Appointment
                      </DropdownMenuItem>
                    </>
                  )}
                  {onDelete && (
                    <DropdownMenuItem
                      onClick={() => onDelete(appointment.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      Delete Appointment
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </CardAction>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Date and Time */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{new Date(appointment.date).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{appointment.time}</span>
          </div>
        </div>

        {/* Patient Info */}
        {showPatientInfo && patient && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Patient:</span>
              <span>{patient.name}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-4 w-4" />
              <span>{patient.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="h-4 w-4" />
              <span>{patient.email}</span>
            </div>
          </div>
        )}

        {/* Doctor Info */}
        {showDoctorInfo && doctor && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Doctor:</span>
              <span>Dr. {doctor.name}</span>
            </div>
            <div className="text-sm text-muted-foreground">
              <span className="font-medium">Specialization:</span> {doctor.specialization}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-4 w-4" />
              <span>{doctor.phone}</span>
            </div>
          </div>
        )}

        {/* Hospital Info */}
        {hospital && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{hospital.name}</span>
          </div>
        )}

        {/* Reason */}
        <div className="space-y-1">
          <span className="text-sm font-medium">Reason:</span>
          <p className="text-sm text-muted-foreground">{appointment.reason}</p>
        </div>

        {/* Notes */}
        {appointment.notes && (
          <div className="space-y-1">
            <span className="text-sm font-medium">Notes:</span>
            <p className="text-sm text-muted-foreground">{appointment.notes}</p>
          </div>
        )}

        {/* Status Indicators */}
        {isUpcoming && appointment.status === "booked" && (
          <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">Upcoming appointment</div>
        )}
        {isPast && appointment.status === "booked" && (
          <div className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded">Past due - needs status update</div>
        )}
      </CardContent>
    </Card>
  )
}
