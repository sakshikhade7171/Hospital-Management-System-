export interface Hospital {
  id: string
  name: string
  address: string
  phone: string
  email: string
  createdAt: string
}

export interface Doctor {
  id: string
  name: string
  specialization: string
  hospitalId: string
  phone: string
  email: string
  availableHours: {
    start: string
    end: string
  }
  createdAt: string
}

export interface Patient {
  id: string
  name: string
  email: string
  phone: string
  dateOfBirth: string
  address: string
  emergencyContact: {
    name: string
    phone: string
    relationship: string
  }
  createdAt: string
}

export interface Appointment {
  id: string
  patientId: string
  doctorId: string
  hospitalId: string
  date: string
  time: string
  reason: string
  status: "booked" | "completed" | "cancelled"
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface User {
  id: string
  name: string
  role: "patient" | "doctor" | "admin"
  email: string
}

export type AppointmentFilter = {
  patientId?: string
  doctorId?: string
  hospitalId?: string
  status?: string
}

export type CreatePatientData = Omit<Patient, "id" | "createdAt">
export type CreateAppointmentData = Omit<Appointment, "id" | "createdAt" | "updatedAt">
export type UpdateAppointmentData = Partial<Pick<Appointment, "status" | "notes" | "date" | "time">>

export interface SystemStats {
  totalHospitals: number
  totalDoctors: number
  totalPatients: number
  totalAppointments: number
  todayAppointments: number
  appointmentsByStatus: {
    booked: number
    completed: number
    cancelled: number
  }
}
