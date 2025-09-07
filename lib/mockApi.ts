import type { Hospital, Doctor, Patient, Appointment } from "./types"

// Utility function to simulate network delay
const delay = (ms: number = Math.random() * 600 + 100) => new Promise((resolve) => setTimeout(resolve, ms))

// Generate unique IDs
const generateId = () => Math.random().toString(36).substr(2, 9)

// Storage keys
const STORAGE_KEYS = {
  HOSPITALS: "hms_hospitals",
  DOCTORS: "hms_doctors",
  PATIENTS: "hms_patients",
  APPOINTMENTS: "hms_appointments",
  CURRENT_USER: "hms_current_user",
} as const

// Initialize seed data
const initializeSeedData = () => {
  const hospitals: Hospital[] = [
    {
      id: "hosp_1",
      name: "Central Medical Center",
      address: "123 Healthcare Ave, Medical District, NY 10001",
      phone: "+1 (555) 123-4567",
      email: "info@centralmedical.com",
      createdAt: new Date("2024-01-01").toISOString(),
    },
  ]

  const doctors: Doctor[] = [
    {
      id: "doc_1",
      name: "Dr. Sarah Johnson",
      specialization: "Cardiology",
      hospitalId: "hosp_1",
      phone: "+1 (555) 234-5678",
      email: "sarah.johnson@centralmedical.com",
      availableHours: {
        start: "09:00",
        end: "17:00",
      },
      createdAt: new Date("2024-01-15").toISOString(),
    },
    {
      id: "doc_2",
      name: "Dr. Michael Chen",
      specialization: "Orthopedics",
      hospitalId: "hosp_1",
      phone: "+1 (555) 345-6789",
      email: "michael.chen@centralmedical.com",
      availableHours: {
        start: "08:00",
        end: "16:00",
      },
      createdAt: new Date("2024-01-20").toISOString(),
    },
  ]

  const patients: Patient[] = [
    {
      id: "pat_1",
      name: "John Smith",
      email: "john.smith@email.com",
      phone: "+1 (555) 456-7890",
      dateOfBirth: "1985-06-15",
      address: "456 Residential St, Hometown, NY 10002",
      emergencyContact: {
        name: "Jane Smith",
        phone: "+1 (555) 567-8901",
        relationship: "Spouse",
      },
      createdAt: new Date("2024-02-01").toISOString(),
    },
  ]

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  const appointments: Appointment[] = [
    {
      id: "apt_1",
      patientId: "pat_1",
      doctorId: "doc_1",
      hospitalId: "hosp_1",
      date: tomorrow.toISOString().split("T")[0],
      time: "10:00",
      reason: "Regular checkup and consultation",
      status: "booked",
      notes: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]

  // Only initialize if data doesn't exist
  if (!localStorage.getItem(STORAGE_KEYS.HOSPITALS)) {
    localStorage.setItem(STORAGE_KEYS.HOSPITALS, JSON.stringify(hospitals))
  }
  if (!localStorage.getItem(STORAGE_KEYS.DOCTORS)) {
    localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(doctors))
  }
  if (!localStorage.getItem(STORAGE_KEYS.PATIENTS)) {
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients))
  }
  if (!localStorage.getItem(STORAGE_KEYS.APPOINTMENTS)) {
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments))
  }
}

// Initialize data on module load
if (typeof window !== "undefined") {
  initializeSeedData()
}

// Generic storage helpers
const getFromStorage = <T>(key: string): T[] => {\
  if (typeof window === 'undefined') return []
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : []
}

const saveToStorage = <T>(key: string, data: T[]): void => {\
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(data))
}

// Hospital API functions\
export const fetchHospitals = async (): Promise<Hospital[]> => {
  await delay()\
  return getFromStorage<Hospital>(STORAGE_KEYS.HOSPITALS)
}
\
export const fetchHospital = async (id: string): Promise<Hospital | null> => {
  await delay()\
  const hospitals = getFromStorage<Hospital>(STORAGE_KEYS.HOSPITALS)
  return hospitals.find(h => h.id === id) || null
}

// Doctor API functions\
export const fetchDoctors = async (hospitalId?: string): Promise<Doctor[]> => {
  await delay()\
  const doctors = getFromStorage<Doctor>(STORAGE_KEYS.DOCTORS)
  return hospitalId ? doctors.filter(d => d.hospitalId === hospitalId) : doctors
}
\
export const fetchDoctor = async (id: string): Promise<Doctor | null> => {
  await delay()\
  const doctors = getFromStorage<Doctor>(STORAGE_KEYS.DOCTORS)
  return doctors.find(d => d.id === id) || null
}

// Patient API functions\
export const fetchPatients = async (): Promise<Patient[]> => {
  await delay()\
  return getFromStorage<Patient>(STORAGE_KEYS.PATIENTS)
}

export const createPatient = async (data: CreatePatientData): Promise<Patient> => {
  await delay()\
  const patients = getFromStorage<Patient>(STORAGE_KEYS.PATIENTS)
  
  const newPatient: Patient = {
    ...data,\
    id: generateId(),
    createdAt: new Date().toISOString()
  }
  
  patients.push(newPatient)
  saveToStorage(STORAGE_KEYS.PATIENTS, patients)
  
  return newPatient
}
\
export const fetchPatient = async (id: string): Promise<Patient | null> => {
  await delay()\
  const patients = getFromStorage<Patient>(STORAGE_KEYS.PATIENTS)
  return patients.find(p => p.id === id) || null
}

// Appointment API functions\
export const fetchAppointments = async (filter?: AppointmentFilter): Promise<Appointment[]> => {
  await delay()\
  let appointments = getFromStorage<Appointment>(STORAGE_KEYS.APPOINTMENTS)
  
  if (filter) {\
    if (filter.patientId) {
      appointments = appointments.filter(a => a.patientId === filter.patientId)
    }
    if (filter.doctorId) {
      appointments = appointments.filter(a => a.doctorId === filter.doctorId)
    }
    if (filter.hospitalId) {
      appointments = appointments.filter(a => a.hospitalId === filter.hospitalId)
    }
    if (filter.status) {
      appointments = appointments.filter(a => a.status === filter.status)
    }
  }
  
  return appointments.sort((a, b) => new Date(a.date + ' ' + a.time).getTime() - new Date(b.date + ' ' + b.time).getTime())
}

export const createAppointment = async (payload: CreateAppointmentData): Promise<Appointment> => {
  await delay()\
  const appointments = getFromStorage<Appointment>(STORAGE_KEYS.APPOINTMENTS)
  
  // Check for conflicts
  const conflictingAppointment = appointments.find(a => 
    a.doctorId === payload.doctorId && 
    a.date === payload.date && 
    a.time === payload.time &&
    a.status !== 'cancelled'
  )
  
  if (conflictingAppointment) {\
    throw new Error('Time slot is already booked')
  }
  
  const newAppointment: Appointment = {
    ...payload,\
    id: generateId(),
    status: 'booked',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  
  appointments.push(newAppointment)
  saveToStorage(STORAGE_KEYS.APPOINTMENTS, appointments)
  
  return newAppointment
}
\
export const updateAppointment = async (id: string, patch: UpdateAppointmentData): Promise<Appointment | null> => {
  await delay()\
  const appointments = getFromStorage<Appointment>(STORAGE_KEYS.APPOINTMENTS)
  
  const index = appointments.findIndex(a => a.id === id)
  if (index === -1) return null
  
  const updatedAppointment = {
    ...appointments[index],\
    ...patch,
    updatedAt: new Date().toISOString()
  }
  
  appointments[index] = updatedAppointment
  saveToStorage(STORAGE_KEYS.APPOINTMENTS, appointments)
  
  return updatedAppointment
}

export const deleteAppointment = async (id: string): Promise<boolean> => {
  await delay()\
  const appointments = getFromStorage<Appointment>(STORAGE_KEYS.APPOINTMENTS)
  
  const index = appointments.findIndex(a => a.id === id)
  if (index === -1) return false
  
  appointments.splice(index, 1)
  saveToStorage(STORAGE_KEYS.APPOINTMENTS, appointments)
  
  return true
}

// Authentication functions
export const loginAs = async (role: 'doctor' | 'patient' | 'admin', id?: string): Promise<User> => {
  await delay()
  \
  let user: User
  
  switch (role) {\
    case 'patient':
      const patients = getFromStorage<Patient>(STORAGE_KEYS.PATIENTS)
      const patient = id ? patients.find(p => p.id === id) : patients[0]
      if (!patient) throw new Error('Patient not found')
      
      user = {\
        id: patient.id,
        name: patient.name,
        role: 'patient',
        email: patient.email
      }
      break
      
    case 'doctor':
      const doctors = getFromStorage<Doctor>(STORAGE_KEYS.DOCTORS)
      const doctor = id ? doctors.find(d => d.id === id) : doctors[0]
      if (!doctor) throw new Error('Doctor not found')
      
      user = {\
        id: doctor.id,
        name: doctor.name,
        role: 'doctor',
        email: doctor.email
      }
      break
      
    case 'admin':
      user = {
        id: 'admin_1',
        name: 'System Administrator',
        role: 'admin',
        email: 'admin@centralmedical.com'
      }
      break
      
    default:
      throw new Error('Invalid role')
  }
  
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user))
  return user
}

export const getCurrentUser = (): User | null => {
  if (typeof window === 'undefined') return null
  const userData = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
  return userData ? JSON.parse(userData) : null
}

export const logout = (): void => {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
}

// Utility functions
export const resetMockData = (): void => {
  if (typeof window === 'undefined') return
  
  // Clear all data
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key)
  })
  
  // Reinitialize seed data
  initializeSeedData()
}

// Enhanced data fetching with relationships
export const fetchAppointmentWithDetails = async (id: string) => {
  await delay()
  const appointment = (await fetchAppointments()).find(a => a.id === id)
  if (!appointment) return null
  
  const [patient, doctor, hospital] = await Promise.all([
    fetchPatient(appointment.patientId),
    fetchDoctor(appointment.doctorId),
    fetchHospital(appointment.hospitalId)
  ])
  
  return {
    ...appointment,
    patient,
    doctor,
    hospital
  }
}

export const fetchAppointmentsWithDetails = async (filter?: AppointmentFilter) => {
  const appointments = await fetchAppointments(filter)
  
  const appointmentsWithDetails = await Promise.all(
    appointments.map(async (appointment) => {
      const [patient, doctor, hospital] = await Promise.all([
        fetchPatient(appointment.patientId),
        fetchDoctor(appointment.doctorId),
        fetchHospital(appointment.hospitalId)
      ])
      
      return {
        ...appointment,
        patient,
        doctor,
        hospital
      }
    })
  )
  
  return appointmentsWithDetails
}

// Statistics for admin dashboard
export const fetchSystemStats = async () => {
  await delay()
  
  const [hospitals, doctors, patients, appointments] = await Promise.all([
    fetchHospitals(),
    fetchDoctors(),
    fetchPatients(),
    fetchAppointments()
  ])
  
  const today = new Date().toISOString().split('T')[0]
  const todayAppointments = appointments.filter(a => a.date === today)
  
  return {
    totalHospitals: hospitals.length,
    totalDoctors: doctors.length,
    totalPatients: patients.length,
    totalAppointments: appointments.length,
    todayAppointments: todayAppointments.length,
    appointmentsByStatus: {
      booked: appointments.filter(a => a.status === 'booked').length,
      completed: appointments.filter(a => a.status === 'completed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length
    }
  }
}
