# 🏥 Hospital Management System (HMS) - Project Documentation

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Database Schema](#database-schema)
5. [Backend Structure](#backend-structure)
6. [Frontend Structure](#frontend-structure)
7. [Core Modules](#core-modules)
8. [API Endpoints](#api-endpoints)
9. [Security & Authentication](#security--authentication)
10. [Deployment & DevOps](#deployment--devops)
11. [Development Workflow](#development-workflow)

---

## 🎯 Project Overview

### Purpose
A comprehensive, production-ready Hospital Management System designed for real-world hospital operations. The system manages patient records, OPD/IPD operations, billing, laboratory, discharge processes, and administrative functions.

### Key Features
- **Multi-role Access Control**: Super Admin, Receptionist, Doctor, Nurse, Accountant, Lab Technician, Pharmacist
- **Patient Management**: Complete patient lifecycle from registration to discharge
- **OPD Management**: Consultation, prescriptions, billing
- **IPD Management**: Admission, bed allocation, daily progress, nursing logs
- **Billing System**: OPD/IPD billing with GST, discounts, partial payments
- **Laboratory Module**: Test catalog, sample collection, result entry, reports
- **Discharge Module**: ICD codes, discharge summary, certificates
- **Reports & Analytics**: Financial reports, statistics, exports

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│  Next.js App Router + TypeScript + Tailwind + ShadCN UI     │
│  - Role-based UI rendering                                  │
│  - Protected routes                                         │
│  - Real-time updates                                        │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS/REST API
┌──────────────────────┴──────────────────────────────────────┐
│                      API GATEWAY LAYER                       │
│  NestJS Controllers + Guards + Interceptors                 │
│  - JWT Authentication                                       │
│  - Role-based authorization                                 │
│  - Request validation                                       │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                    BUSINESS LOGIC LAYER                    │
│  NestJS Services + Modules                                   │
│  - Patient Management                                        │
│  - OPD/IPD Operations                                        │
│  - Billing Logic                                             │
│  - Laboratory Processing                                     │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                      DATA ACCESS LAYER                      │
│  Prisma ORM + PostgreSQL                                     │
│  - Type-safe queries                                        │
│  - Migrations                                               │
│  - Connection pooling                                       │
└─────────────────────────────────────────────────────────────┘
```

### Module Architecture

```
HMS System
├── Authentication & Authorization
│   ├── JWT + Refresh Tokens
│   ├── RBAC (Role-Based Access Control)
│   └── Permission Guards
├── Patient Management
│   ├── Registration (OPD/IPD)
│   ├── Patient Search & History
│   └── Document Management
├── OPD Module
│   ├── Consultation
│   ├── Prescription
│   └── OPD Billing
├── IPD Module
│   ├── Admission
│   ├── Bed Management
│   ├── Daily Progress
│   └── Nursing Station
├── Billing System
│   ├── OPD Billing
│   ├── IPD Billing
│   ├── Payments
│   └── Invoices
├── Laboratory
│   ├── Test Catalog
│   ├── Sample Collection
│   └── Result Entry
├── Discharge
│   ├── ICD Codes
│   ├── Discharge Summary
│   └── Certificates
└── Reports & Analytics
    ├── Financial Reports
    ├── Statistics
    └── Exports
```

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 3.x
- **UI Components**: ShadCN UI
- **Forms**: React Hook Form + Zod
- **Tables**: TanStack Table (React Table)
- **HTTP Client**: Axios
- **State Management**: React Context + Hooks
- **Date Handling**: date-fns
- **PDF Generation**: jsPDF / react-pdf

### Backend
- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL 15+
- **ORM**: Prisma 5.x
- **Authentication**: JWT + Refresh Tokens
- **Validation**: class-validator + class-transformer
- **API Documentation**: Swagger/OpenAPI
- **File Upload**: Multer
- **PDF Generation**: PDFKit

### DevOps & Tools
- **Containerization**: Docker + Docker Compose
- **Environment**: dotenv
- **Testing**: Jest (Backend), Vitest (Frontend)
- **Linting**: ESLint
- **Formatting**: Prettier
- **Version Control**: Git

---

## 🗄️ Database Schema

### Entity Relationship Diagram

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│    User     │────────▶│    Role     │         │ Permission  │
│             │         │             │         │             │
│ - id        │         │ - id        │         │ - id        │
│ - email     │         │ - name      │         │ - name      │
│ - password  │         │ - code      │         │ - code      │
│ - roleId    │         │             │         │             │
│ - staffId   │         └─────────────┘         └─────────────┘
└──────┬──────┘
       │
       │
┌──────▼──────┐         ┌─────────────┐
│   Staff     │         │   Patient   │
│             │         │             │
│ - id        │         │ - id        │
│ - name      │         │ - uhid      │
│ - empId     │         │ - name      │
│ - dept      │         │ - dob       │
│ - shift     │         │ - gender    │
│             │         │ - mobile    │
└─────────────┘         │ - address   │
                        └──────┬──────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
        ┌───────▼──────┐ ┌─────▼──────┐ ┌─────▼──────┐
        │ OPD Record   │ │ IPD Admission│ │  Lab Test │
        │              │ │             │ │           │
        │ - id         │ │ - id        │ │ - id      │
        │ - patientId  │ │ - patientId │ │ - patientId│
        │ - doctorId   │ │ - bedId     │ │ - testId  │
        │ - diagnosis  │ │ - admission │ │ - status  │
        │ - prescription│ │ - discharge │ │ - result  │
        └──────┬───────┘ └─────┬──────┘ └───────────┘
               │               │
               │               │
        ┌──────▼───────┐ ┌─────▼──────┐
        │ OPD Bill     │ │ IPD Bill   │
        │              │ │            │
        │ - id         │ │ - id       │
        │ - opdId      │ │ - ipdId    │
        │ - amount     │ │ - amount   │
        │ - paid       │ │ - paid     │
        └──────────────┘ └────────────┘
```

### Core Tables

#### 1. Users & Authentication
- `users`: User accounts with authentication
- `roles`: System roles (Super Admin, Receptionist, Doctor, etc.)
- `permissions`: Granular permissions
- `role_permissions`: Many-to-many role-permission mapping
- `refresh_tokens`: JWT refresh token storage

#### 2. Staff Management
- `staff`: Staff profiles with department, shift, etc.
- `departments`: Hospital departments
- `shifts`: Shift schedules

#### 3. Patient Management
- `patients`: Core patient information (UHID, demographics)
- `patient_documents`: Attached documents (scans, reports)
- `patient_insurance`: Insurance/TPA details
- `emergency_contacts`: Emergency contact information

#### 4. OPD Module
- `opd_records`: OPD consultation records
- `prescriptions`: Doctor prescriptions
- `opd_bills`: OPD billing records
- `opd_bill_items`: Line items for OPD bills

#### 5. IPD Module
- `ipd_admissions`: IPD admission records
- `beds`: Bed inventory (ward, ICU, etc.)
- `bed_allocations`: Current bed assignments
- `daily_progress`: Daily progress notes
- `nursing_logs`: Nursing station logs
- `treatment_charts`: Treatment charts
- `ipd_bills`: IPD billing records
- `ipd_bill_items`: Line items for IPD bills

#### 6. Laboratory
- `lab_tests`: Test catalog
- `lab_test_requests`: Test requests
- `lab_results`: Test results
- `lab_samples`: Sample collection records

#### 7. Discharge
- `discharges`: Discharge records
- `icd_codes`: ICD-10 diagnosis codes
- `discharge_summaries`: Discharge summary documents

#### 8. Billing
- `bills`: Master bill records
- `bill_items`: Bill line items
- `payments`: Payment transactions
- `payment_methods`: Payment method types

#### 9. Reports & Analytics
- `report_templates`: Report templates
- `report_logs`: Report generation logs

---

## 📁 Backend Structure

```
server/
├── src/
│   ├── main.ts                    # Application entry point
│   ├── app.module.ts              # Root module
│   │
│   ├── common/                    # Shared utilities
│   │   ├── decorators/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   ├── filters/
│   │   ├── pipes/
│   │   └── utils/
│   │
│   ├── config/                    # Configuration
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   └── app.config.ts
│   │
│   ├── auth/                      # Authentication Module
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── strategies/
│   │   │   ├── jwt.strategy.ts
│   │   │   └── refresh.strategy.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   └── decorators/
│   │       ├── current-user.decorator.ts
│   │       └── roles.decorator.ts
│   │
│   ├── users/                     # User Management
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── dto/
│   │
│   ├── roles/                     # Role & Permission Management
│   │   ├── roles.module.ts
│   │   ├── roles.controller.ts
│   │   ├── roles.service.ts
│   │   └── dto/
│   │
│   ├── staff/                     # Staff Management
│   │   ├── staff.module.ts
│   │   ├── staff.controller.ts
│   │   ├── staff.service.ts
│   │   └── dto/
│   │
│   ├── patients/                  # Patient Management
│   │   ├── patients.module.ts
│   │   ├── patients.controller.ts
│   │   ├── patients.service.ts
│   │   ├── dto/
│   │   └── entities/
│   │
│   ├── opd/                       # OPD Module
│   │   ├── opd.module.ts
│   │   ├── opd.controller.ts
│   │   ├── opd.service.ts
│   │   ├── dto/
│   │   └── entities/
│   │
│   ├── ipd/                       # IPD Module
│   │   ├── ipd.module.ts
│   │   ├── ipd.controller.ts
│   │   ├── ipd.service.ts
│   │   ├── beds/
│   │   │   ├── beds.module.ts
│   │   │   ├── beds.controller.ts
│   │   │   └── beds.service.ts
│   │   ├── progress/
│   │   │   ├── progress.module.ts
│   │   │   └── progress.service.ts
│   │   └── dto/
│   │
│   ├── billing/                   # Billing Module
│   │   ├── billing.module.ts
│   │   ├── billing.controller.ts
│   │   ├── billing.service.ts
│   │   ├── opd-billing/
│   │   ├── ipd-billing/
│   │   └── dto/
│   │
│   ├── laboratory/                # Laboratory Module
│   │   ├── laboratory.module.ts
│   │   ├── laboratory.controller.ts
│   │   ├── laboratory.service.ts
│   │   ├── tests/
│   │   ├── samples/
│   │   └── dto/
│   │
│   ├── discharge/                 # Discharge Module
│   │   ├── discharge.module.ts
│   │   ├── discharge.controller.ts
│   │   ├── discharge.service.ts
│   │   ├── icd-codes/
│   │   └── dto/
│   │
│   └── reports/                   # Reports Module
│       ├── reports.module.ts
│       ├── reports.controller.ts
│       ├── reports.service.ts
│       └── dto/
│
├── prisma/
│   ├── schema.prisma              # Prisma schema
│   ├── migrations/                # Database migrations
│   └── seed.ts                    # Seed data
│
├── test/                          # E2E tests
├── .env.example
├── .env
├── .gitignore
├── nest-cli.json
├── package.json
├── tsconfig.json
└── docker-compose.yml
```

---

## 🎨 Frontend Structure

```
client/
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── layout.tsx            # Root layout
│   │   ├── page.tsx               # Home page
│   │   │
│   │   ├── (auth)/                # Auth routes group
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (dashboard)/           # Protected dashboard routes
│   │   │   ├── layout.tsx         # Dashboard layout
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx       # Reception dashboard
│   │   │   │
│   │   │   ├── patients/
│   │   │   │   ├── page.tsx       # Patient list
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx   # Patient details
│   │   │   │   └── register/
│   │   │   │       └── page.tsx   # New patient
│   │   │   │
│   │   │   ├── opd/
│   │   │   │   ├── page.tsx       # OPD list
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx   # OPD consultation
│   │   │   │   └── billing/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── ipd/
│   │   │   │   ├── page.tsx       # IPD list
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx   # IPD details
│   │   │   │   ├── admission/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── beds/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── billing/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── opd/
│   │   │   │   └── ipd/
│   │   │   │
│   │   │   ├── laboratory/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── tests/
│   │   │   │   └── results/
│   │   │   │
│   │   │   ├── discharge/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── reports/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── financial/
│   │   │   │   └── statistics/
│   │   │   │
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   │
│   │   └── api/                   # API routes (if needed)
│   │
│   ├── components/                # Reusable components
│   │   ├── ui/                    # ShadCN UI components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── table.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── form.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── DashboardTiles.tsx
│   │   │   └── Navigation.tsx
│   │   │
│   │   ├── patients/
│   │   │   ├── PatientForm.tsx
│   │   │   ├── PatientTable.tsx
│   │   │   ├── PatientCard.tsx
│   │   │   └── PatientSearch.tsx
│   │   │
│   │   ├── opd/
│   │   │   ├── OPDConsultation.tsx
│   │   │   ├── PrescriptionForm.tsx
│   │   │   └── OPDTable.tsx
│   │   │
│   │   ├── ipd/
│   │   │   ├── IPDAdmissionForm.tsx
│   │   │   ├── BedAllocation.tsx
│   │   │   ├── ProgressNotes.tsx
│   │   │   └── IPDTable.tsx
│   │   │
│   │   ├── billing/
│   │   │   ├── BillForm.tsx
│   │   │   ├── PaymentForm.tsx
│   │   │   ├── InvoiceView.tsx
│   │   │   └── BillTable.tsx
│   │   │
│   │   ├── laboratory/
│   │   │   ├── TestRequestForm.tsx
│   │   │   ├── ResultEntryForm.tsx
│   │   │   └── LabReportView.tsx
│   │   │
│   │   └── discharge/
│   │       ├── DischargeForm.tsx
│   │       ├── DischargeSummary.tsx
│   │       └── ICDCodeSelector.tsx
│   │
│   ├── lib/                       # Utilities
│   │   ├── utils.ts
│   │   ├── api.ts                 # Axios instance
│   │   ├── auth.ts                # Auth helpers
│   │   └── constants.ts
│   │
│   ├── hooks/                     # Custom hooks
│   │   ├── useAuth.ts
│   │   ├── usePatients.ts
│   │   ├── useOPD.ts
│   │   └── useIPD.ts
│   │
│   ├── store/                     # State management
│   │   ├── authStore.ts
│   │   └── patientStore.ts
│   │
│   ├── types/                     # TypeScript types
│   │   ├── auth.ts
│   │   ├── patient.ts
│   │   ├── opd.ts
│   │   ├── ipd.ts
│   │   └── billing.ts
│   │
│   └── styles/
│       └── globals.css            # Global styles
│
├── public/                        # Static assets
│   ├── images/
│   └── icons/
│
├── .env.local
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## 🔑 Core Modules

### 1. Authentication & Authorization

**Features:**
- JWT-based authentication
- Refresh token rotation
- Role-based access control (RBAC)
- Permission-based API guards
- Session management

**Roles:**
- **Super Admin**: Full system access
- **Receptionist**: Patient registration, appointments, basic billing
- **Doctor**: Patient consultation, prescriptions, progress notes
- **Nurse**: Nursing logs, patient monitoring, basic updates
- **Accountant**: Billing, payments, financial reports
- **Lab Technician**: Lab test management, result entry
- **Pharmacist**: Pharmacy operations, medication dispensing

### 2. Patient Management

**Features:**
- Auto-generated UHID (Unique Hospital ID)
- Complete patient profile (demographics, contact, insurance)
- Patient search with filters (name, UHID, mobile, date)
- Patient history timeline
- Document attachment (scans, reports, ID proofs)
- Emergency contact management
- Insurance/TPA integration

**Workflows:**
- OPD Registration → Consultation → Billing
- IPD Registration → Admission → Treatment → Discharge

### 3. OPD Management

**Features:**
- Token system for queue management
- Doctor consultation interface
- Diagnosis entry
- Prescription management
- OPD billing integration
- OPD reports and history

**Flow:**
1. Patient Registration (if new)
2. Token Generation
3. Doctor Consultation
4. Diagnosis & Prescription
5. OPD Billing
6. Payment & Invoice

### 4. IPD Management

**Features:**
- IPD admission process
- Bed/Ward/ICU allocation
- Daily progress notes
- Nursing station logs
- Treatment charts
- Relative details management
- IPD patient list with filters

**Workflow:**
1. IPD Admission Request
2. Bed Availability Check
3. Bed Allocation
4. Daily Progress Updates
5. Treatment & Monitoring
6. Discharge Process

### 5. Billing System

**OPD Billing:**
- Consultation fees
- Lab test charges
- Pharmacy charges
- Procedure charges
- GST/Tax calculation
- Discounts
- Payment processing

**IPD Billing:**
- Room charges (daily basis)
- Doctor visit charges
- Procedure charges
- ICU charges
- Medication charges
- Lab charges
- Auto bill calculation
- Partial payments
- Final bill generation

**Features:**
- Real-time bill calculation
- Multiple payment methods
- Payment history
- Invoice PDF generation
- Refund processing
- Financial reports

### 6. Laboratory Module

**Features:**
- Test catalog management
- Test request creation
- Sample collection tracking
- Result entry (text, numeric, file uploads)
- Report generation (PDF)
- Report linking to patient profile
- Test status tracking

**Workflow:**
1. Doctor requests test
2. Sample collection
3. Lab processing
4. Result entry
5. Report generation
6. Report delivery to patient/doctor

### 7. Discharge Module

**Features:**
- ICD-10 diagnosis code selection
- Discharge summary generation
- Medication list
- Follow-up advice
- Discharge certificate (PDF)
- Discharge billing finalization

**Components:**
- ICD code search and selection
- Discharge summary template
- Certificate generation
- Final bill settlement

### 8. Reports & Analytics

**Report Types:**
- Daily collection report
- Doctor-wise revenue
- OPD/IPD statistics
- Patient statistics
- Financial reports
- Lab test reports
- Discharge reports

**Features:**
- Date range filters
- Export to CSV/Excel
- PDF generation
- Dashboard charts
- Real-time statistics

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/login              # Login
POST   /api/auth/refresh            # Refresh token
POST   /api/auth/logout             # Logout
GET    /api/auth/me                 # Get current user
```

### Patients
```
GET    /api/patients                # List patients (with filters)
GET    /api/patients/:id            # Get patient details
POST   /api/patients                # Register new patient
PUT    /api/patients/:id            # Update patient
GET    /api/patients/:id/history    # Patient history
POST   /api/patients/:id/documents  # Upload document
```

### OPD
```
GET    /api/opd                     # List OPD records
GET    /api/opd/:id                 # Get OPD record
POST   /api/opd                     # Create OPD record
PUT    /api/opd/:id                 # Update OPD record
POST   /api/opd/:id/prescription    # Add prescription
GET    /api/opd/tokens              # Get token queue
```

### IPD
```
GET    /api/ipd                     # List IPD admissions
GET    /api/ipd/:id                 # Get IPD details
POST   /api/ipd                     # Create admission
PUT    /api/ipd/:id                 # Update admission
GET    /api/ipd/:id/progress        # Get progress notes
POST   /api/ipd/:id/progress        # Add progress note
GET    /api/beds                    # List beds
POST   /api/beds/allocate           # Allocate bed
```

### Billing
```
GET    /api/billing/opd             # OPD bills
GET    /api/billing/ipd             # IPD bills
POST   /api/billing/opd             # Create OPD bill
POST   /api/billing/ipd             # Create IPD bill
POST   /api/billing/:id/payment     # Process payment
GET    /api/billing/:id/invoice     # Get invoice PDF
```

### Laboratory
```
GET    /api/lab/tests               # List tests
GET    /api/lab/tests/:id           # Get test details
POST   /api/lab/requests            # Create test request
GET    /api/lab/requests            # List requests
POST   /api/lab/results             # Enter result
GET    /api/lab/results/:id         # Get result
GET    /api/lab/results/:id/report  # Get report PDF
```

### Discharge
```
GET    /api/discharge               # List discharges
GET    /api/discharge/:id           # Get discharge details
POST   /api/discharge               # Create discharge
GET    /api/icd-codes               # Search ICD codes
GET    /api/discharge/:id/certificate # Get certificate PDF
```

### Reports
```
GET    /api/reports/financial       # Financial reports
GET    /api/reports/statistics      # Statistics
GET    /api/reports/daily-collection # Daily collection
POST   /api/reports/export          # Export report
```

---

## 🔐 Security & Authentication

### Authentication Flow
1. User logs in with email/password
2. Server validates credentials
3. Server generates JWT access token (15 min expiry)
4. Server generates refresh token (7 days expiry)
5. Tokens stored in HTTP-only cookies (or returned in response)
6. Client stores tokens securely
7. Client includes access token in Authorization header
8. On token expiry, client uses refresh token to get new access token

### Authorization
- **Role Guards**: Check user role before route access
- **Permission Guards**: Check specific permissions
- **Resource Guards**: Check ownership/resource access

### Security Measures
- Password hashing with bcrypt (salt rounds: 10)
- JWT token signing with secret key
- Refresh token rotation
- CORS configuration
- Rate limiting
- Input validation and sanitization
- SQL injection protection (Prisma)
- XSS protection
- CSRF protection

---

## 🚀 Deployment & DevOps

### Docker Setup
```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: hms
      POSTGRES_USER: hms_user
      POSTGRES_PASSWORD: hms_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./server
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://hms_user:hms_password@postgres:5432/hms
    depends_on:
      - postgres

  frontend:
    build: ./client
    ports:
      - "3001:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3000
    depends_on:
      - backend
```

### Environment Variables

**Backend (.env)**
```
DATABASE_URL="postgresql://user:password@localhost:5432/hms"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_SECRET="your-refresh-secret"
JWT_REFRESH_EXPIRES_IN="7d"
PORT=3000
NODE_ENV=development
```

**Frontend (.env.local)**
```
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Hospital Management System
```

---

## 💻 Development Workflow

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Docker (optional)
- Git

### Setup Steps

1. **Clone Repository**
```bash
git clone <repository-url>
cd management
```

2. **Backend Setup**
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your database credentials
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

3. **Frontend Setup**
```bash
cd client
npm install
cp .env.example .env.local
# Edit .env.local with API URL
npm run dev
```

4. **Database Migrations**
```bash
cd server
npx prisma migrate dev --name migration_name
npx prisma generate
```

### Development Commands

**Backend:**
- `npm run start:dev` - Start development server
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run test` - Run tests
- `npm run lint` - Lint code

**Frontend:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Lint code

---

## 📊 Future Enhancements

1. **Real-time Features**
   - WebSocket integration for live updates
   - Real-time notifications
   - Live dashboard statistics

2. **Advanced Features**
   - Telemedicine integration
   - Appointment scheduling system
   - Pharmacy inventory management
   - Blood bank management
   - Ambulance service tracking
   - OT (Operation Theater) management

3. **Analytics & AI**
   - Predictive analytics
   - Patient risk assessment
   - Revenue forecasting
   - Resource optimization

4. **Integration**
   - HL7/FHIR compliance
   - Insurance API integration
   - Lab equipment integration
   - Payment gateway integration

5. **Mobile App**
   - React Native mobile app
   - Patient portal
   - Doctor mobile app

---

## 📝 Notes

- All code follows TypeScript strict mode
- All API endpoints are RESTful
- Database uses proper indexing for performance
- All sensitive operations are logged
- System is designed for horizontal scaling
- Code is production-ready with error handling
- Comprehensive validation on all inputs
- Proper error messages for debugging

---

## 📞 Support & Documentation

For detailed API documentation, run the backend server and visit:
- Swagger UI: `http://localhost:3000/api/docs`

For database schema visualization:
- Prisma Studio: `npx prisma studio`

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Production Ready
