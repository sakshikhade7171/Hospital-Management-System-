"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { fetchHospitals, fetchDoctors, createAppointment } from "@/lib/mockApi"
import type { Hospital, Doctor, CreateAppointmentData } from "@/lib/types"

interface AppointmentFormProps {
  patientId: string
  onSuccess?: (appointment: any) => void
  onCancel?: () => void
  className?: string
}

interface FormData {
  hospitalId: string
  doctorId: string
  date: Date
  time: string
  reason: string
}

const timeSlots = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
]

export function AppointmentForm({ patientId, onSuccess, onCancel, className }: AppointmentFormProps) {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<FormData>({
    defaultValues: {
      hospitalId: "",
      doctorId: "",
      date: undefined,
      time: "",
      reason: "",
    },
  })

  const selectedHospitalId = form.watch("hospitalId")

  // Load hospitals on mount
  useEffect(() => {
    const loadHospitals = async () => {
      setLoading(true)
      try {
        const hospitalData = await fetchHospitals()
        setHospitals(hospitalData)
      } catch (error) {
        console.error("Failed to load hospitals:", error)
      } finally {
        setLoading(false)
      }
    }
    loadHospitals()
  }, [])

  // Load doctors when hospital changes
  useEffect(() => {
    const loadDoctors = async () => {
      if (!selectedHospitalId) {
        setDoctors([])
        return
      }

      setLoading(true)
      try {
        const doctorData = await fetchDoctors(selectedHospitalId)
        setDoctors(doctorData)
        // Reset doctor selection when hospital changes
        form.setValue("doctorId", "")
      } catch (error) {
        console.error("Failed to load doctors:", error)
      } finally {
        setLoading(false)
      }
    }
    loadDoctors()
  }, [selectedHospitalId, form])

  const onSubmit = async (data: FormData) => {
    setSubmitting(true)
    try {
      const appointmentData: CreateAppointmentData = {
        patientId,
        hospitalId: data.hospitalId,
        doctorId: data.doctorId,
        date: format(data.date, "yyyy-MM-dd"),
        time: data.time,
        reason: data.reason,
        status: "booked",
      }

      const appointment = await createAppointment(appointmentData)
      onSuccess?.(appointment)
      form.reset()
    } catch (error) {
      console.error("Failed to create appointment:", error)
      // You could add toast notification here
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Book New Appointment</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Hospital Selection */}
            <FormField
              control={form.control}
              name="hospitalId"
              rules={{ required: "Please select a hospital" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hospital</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a hospital" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {hospitals.map((hospital) => (
                        <SelectItem key={hospital.id} value={hospital.id}>
                          {hospital.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Doctor Selection */}
            <FormField
              control={form.control}
              name="doctorId"
              rules={{ required: "Please select a doctor" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Doctor</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={!selectedHospitalId || loading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a doctor" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {doctors.map((doctor) => (
                        <SelectItem key={doctor.id} value={doctor.id}>
                          Dr. {doctor.name} - {doctor.specialization}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date Selection */}
            <FormField
              control={form.control}
              name="date"
              rules={{ required: "Please select a date" }}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                        >
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Time Selection */}
            <FormField
              control={form.control}
              name="time"
              rules={{ required: "Please select a time" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Time</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a time" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {timeSlots.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Reason */}
            <FormField
              control={form.control}
              name="reason"
              rules={{ required: "Please provide a reason for the appointment" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for Visit</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the reason for your appointment..."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Form Actions */}
            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={submitting} className="flex-1">
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Book Appointment
              </Button>
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
