# Hospital Management System

A comprehensive frontend-only Hospital Management System built with Next.js 15, TypeScript, and Tailwind CSS. This system provides role-based dashboards for patients, doctors, and administrators with a complete mock API for development.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or pnpm

### Installation & Setup

\`\`\`bash
# Install dependencies
npm install
# or
pnpm install

# Start development server
npm run dev
# or  
pnpm dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Available Scripts

\`\`\`bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
npm run type-check # Run TypeScript compiler check
\`\`\`

## 📱 Features

### Multi-Role Dashboard System
- **Patient Portal**: Book appointments, view medical history
- **Doctor Portal**: Manage appointments, update patient records  
- **Admin Portal**: System overview, user management

### Key Capabilities
- ✅ Responsive, mobile-first design
- ✅ Accessibility compliant (ARIA attributes, semantic HTML)
- ✅ Real-time appointment booking with conflict detection
- ✅ localStorage-based persistence (no backend required)
- ✅ Mock API with realistic network delays
- ✅ TypeScript strict mode for type safety

## 🏗️ Architecture

### Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **Components**: Radix UI primitives + shadcn/ui style
- **Icons**: Lucide React
- **State**: localStorage + React state

### Project Structure
\`\`\`
src/
├── app/
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Landing page
│   └── (dashboard)/
│       ├── layout.tsx             # Dashboard shell
│       ├── patient/page.tsx       # Patient dashboard
│       ├── doctor/page.tsx        # Doctor dashboard
│       └── admin/page.tsx         # Admin dashboard
├── components/
│   ├── ui/                        # Reusable UI components
│   └── [feature-components]       # Feature-specific components
└── lib/
    ├── types.ts                   # TypeScript definitions
    ├── mockApi.ts                 # Mock API implementation
    └── utils.ts                   # Utility functions
\`\`\`

## 🔌 Mock API Reference

The system includes a complete mock API (`lib/mockApi.ts`) that simulates backend functionality using localStorage with realistic network delays (100-700ms).

### Core Data Types

\`\`\`typescript
interface Hospital {
  id: string
  name: string
  address: string
  phone: string
  email: string
  createdAt: string
}

interface Doctor {
  id: string
  name: string
  specialization: string
  hospitalId: string
  phone: string
  email: string
  availableHours: { start: string; end: string }
  createdAt: string
}

interface Patient {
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

interface Appointment {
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
\`\`\`

### API Functions

#### Hospitals
\`\`\`typescript
fetchHospitals(): Promise<Hospital[]>
fetchHospital(id: string): Promise<Hospital | null>
\`\`\`

#### Doctors  
\`\`\`typescript
fetchDoctors(hospitalId?: string): Promise<Doctor[]>
fetchDoctor(id: string): Promise<Doctor | null>
\`\`\`

#### Patients
\`\`\`typescript
fetchPatients(): Promise<Patient[]>
fetchPatient(id: string): Promise<Patient | null>
createPatient(data: CreatePatientData): Promise<Patient>
\`\`\`

#### Appointments
\`\`\`typescript
fetchAppointments(filter?: AppointmentFilter): Promise<Appointment[]>
createAppointment(payload: CreateAppointmentData): Promise<Appointment>
updateAppointment(id: string, patch: UpdateAppointmentData): Promise<Appointment | null>
deleteAppointment(id: string): Promise<boolean>
\`\`\`

#### Authentication
\`\`\`typescript
loginAs(role: 'doctor'|'patient'|'admin', id?: string): Promise<User>
getCurrentUser(): User | null
logout(): void
\`\`\`

#### Utilities
\`\`\`typescript
resetMockData(): void
fetchSystemStats(): Promise<SystemStats>
\`\`\`

## 🌐 Backend API Endpoints

When ready to connect a real backend, implement these REST endpoints:

### Hospitals
\`\`\`http
GET    /api/hospitals
GET    /api/hospitals/:id
\`\`\`

**Response Example:**
\`\`\`json
{
  "id": "hosp_1",
  "name": "Central Medical Center", 
  "address": "123 Healthcare Ave, Medical District, NY 10001",
  "phone": "+1 (555) 123-4567",
  "email": "info@centralmedical.com",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
\`\`\`

### Doctors
\`\`\`http
GET    /api/doctors?hospitalId=hosp_1
GET    /api/doctors/:id
\`\`\`

**Response Example:**
\`\`\`json
{
  "id": "doc_1",
  "name": "Dr. Sarah Johnson",
  "specialization": "Cardiology",
  "hospitalId": "hosp_1", 
  "phone": "+1 (555) 234-5678",
  "email": "sarah.johnson@centralmedical.com",
  "availableHours": {
    "start": "09:00",
    "end": "17:00"
  },
  "createdAt": "2024-01-15T00:00:00.000Z"
}
\`\`\`

### Patients
\`\`\`http
GET    /api/patients
POST   /api/patients
GET    /api/patients/:id
\`\`\`

**POST Request Example:**
\`\`\`json
{
  "name": "John Smith",
  "email": "john.smith@email.com", 
  "phone": "+1 (555) 456-7890",
  "dateOfBirth": "1985-06-15",
  "address": "456 Residential St, Hometown, NY 10002",
  "emergencyContact": {
    "name": "Jane Smith",
    "phone": "+1 (555) 567-8901", 
    "relationship": "Spouse"
  }
}
\`\`\`

### Appointments
\`\`\`http
GET    /api/appointments?patientId=pat_1&doctorId=doc_1&status=booked
POST   /api/appointments
PUT    /api/appointments/:id
DELETE /api/appointments/:id
\`\`\`

**POST Request Example:**
\`\`\`json
{
  "patientId": "pat_1",
  "doctorId": "doc_1", 
  "hospitalId": "hosp_1",
  "date": "2024-12-15",
  "time": "10:00",
  "reason": "Regular checkup and consultation"
}
\`\`\`

**PUT Request Example:**
\`\`\`json
{
  "status": "completed",
  "notes": "Patient is in good health. Recommended annual checkup."
}
\`\`\`

### Authentication
\`\`\`http
POST   /api/auth/login
\`\`\`

**Request Example:**
\`\`\`json
{
  "email": "john.smith@email.com",
  "password": "password123",
  "role": "patient"
}
\`\`\`

**Response Example:**
\`\`\`json
{
  "user": {
    "id": "pat_1",
    "name": "John Smith", 
    "role": "patient",
    "email": "john.smith@email.com"
  },
  "token": "jwt_token_here"
}
\`\`\`

## 🔄 Switching to Real Backend

To connect a real backend:

1. **Replace Mock API**: Update imports in components from `lib/mockApi` to your API client
2. **Add Authentication**: Implement JWT token handling and protected routes
3. **Environment Variables**: Add API base URL and authentication keys
4. **Error Handling**: Add proper error boundaries and loading states
5. **Data Validation**: Add request/response validation with libraries like Zod

**Example Migration:**
\`\`\`typescript
// Before (Mock API)
import { fetchAppointments } from '@/lib/mockApi'

// After (Real API)  
import { fetchAppointments } from '@/lib/apiClient'
\`\`\`

## 🧪 Demo Data

The system comes with pre-seeded demo data:
- 1 Hospital: Central Medical Center
- 2 Doctors: Dr. Sarah Johnson (Cardiology), Dr. Michael Chen (Orthopedics)  
- 1 Patient: John Smith
- 1 Appointment: Tomorrow at 10:00 AM

**Reset Demo Data**: Use the "Reset Demo Data" button in any dashboard or call `resetMockData()` programmatically.

## 🎯 Test User Accounts

Use these for testing different role access:

\`\`\`typescript
// Patient Login
await loginAs('patient', 'pat_1') // John Smith

// Doctor Login  
await loginAs('doctor', 'doc_1')  // Dr. Sarah Johnson
await loginAs('doctor', 'doc_2')  // Dr. Michael Chen

// Admin Login
await loginAs('admin')            // System Administrator
\`\`\`

## 📋 Development Guidelines

### Code Style
- TypeScript strict mode enabled
- ESLint + Prettier configured
- Consistent component patterns following shadcn/ui conventions

### Accessibility
- Semantic HTML elements (`main`, `header`, `nav`)
- ARIA attributes on interactive elements
- Screen reader friendly with `sr-only` classes
- Keyboard navigation support

### Responsive Design
- Mobile-first approach
- Collapsible sidebar on small screens
- Touch-friendly button sizes (minimum 44px)
- Flexible grid layouts

## 🚀 Deployment

### Vercel (Recommended)
\`\`\`bash
npm run build
# Deploy to Vercel
\`\`\`

### Other Platforms
\`\`\`bash
npm run build
npm run start
\`\`\`

## 📄 License

MIT License - feel free to use this project for learning and development.

---

**Built with ❤️ using Next.js 15, TypeScript, and Tailwind CSS**
