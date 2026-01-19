# Super Admin Functionality Implementation

## Overview
This document outlines the complete super admin functionality implementation for the Hospital Management System.

## Frontend Implementation

### 1. Admin Panel Structure
- **Route**: `/admin`
- **Access**: Super Admin only (role code: `SUPER_ADMIN`)
- **Location**: `client/src/sections/admin/`

### 2. Features Implemented

#### A. User Management (`/admin` → Users Tab)
- **View all users** in the system
- **Filter by role**: Super Admin, Doctors, Nurses, Receptionists, Accountants, Lab Technicians
- **Block/Unblock users** with toggle button
- **Display user information**: Name, Email, Role, Designation, Status, Created Date
- **Location**: `client/src/sections/admin/user-management/`

#### B. Branch Management (`/admin` → Branches Tab)
- **Create branches** with name, code, address, phone, email
- **Edit branches**
- **Delete branches**
- **View all branches** in a table
- **Location**: `client/src/sections/admin/branch-management/`
- **Sidebar Integration**: Branches appear in sidebar as "workspaces" (Team 1, Team 2, etc.)

#### C. System Settings (`/admin` → Settings Tab)
- **Change hospital name**
- **Upload/change hospital logo**
- **Save settings** to backend
- **Location**: `client/src/sections/admin/system-settings/`

#### D. Enhanced Billing
- **Patient-specific bills**: New tab in billing view to view all bills for a selected patient
- **Bill summary**: Shows total bills, total amount, paid amount, pending amount
- **PDF Export**: Download bills as PDF
- **Location**: `client/src/sections/billing/patient-bills/`

#### E. Patient Reports XML Export
- **Export button** in patients table
- **Downloads patient report** in XML format
- **Location**: Integrated in `client/src/sections/patients/patients-table.tsx`

### 3. API Methods Added (`client/src/services/api.ts`)

```typescript
// Admin - Users Management
getAllUsers(page?, limit?, roleCode?)
toggleUserStatus(userId, isActive)

// Admin - Branches
getBranches()
createBranch(data)
updateBranch(id, data)
deleteBranch(id)

// Admin - System Settings
getSystemSettings()
updateSystemSettings(data)

// Enhanced Billing
getPatientBills(patientId)
generateBillPDF(billId)

// Patient Reports
exportPatientReportXML(patientId)
```

### 4. Navigation Updates
- **Admin link** appears in sidebar only for Super Admin users
- **Dynamic branches** loaded from backend and displayed in sidebar
- **Role-based access**: Navigation filtered based on user role

### 5. Auth Context Updates
- **Role tracking**: User role stored in context
- **Super Admin check**: `isSuperAdmin` boolean available
- **Role persistence**: Role stored in localStorage

## Backend Endpoints Required

### 1. Admin - Users Management

#### GET `/api/admin/users`
- **Query Params**: `page`, `limit`, `roleCode`
- **Response**: `{ data: User[], meta: { total: number } }`
- **Auth**: Super Admin only
- **Description**: Get all users with optional role filtering

#### PATCH `/api/admin/users/:id/status`
- **Body**: `{ isActive: boolean }`
- **Response**: Updated user object
- **Auth**: Super Admin only
- **Description**: Block or unblock a user

### 2. Admin - Branches

#### GET `/api/admin/branches`
- **Response**: `Branch[]`
- **Auth**: Super Admin only
- **Description**: Get all branches

#### POST `/api/admin/branches`
- **Body**: `{ name: string, code: string, address?: string, phone?: string, email?: string }`
- **Response**: Created branch object
- **Auth**: Super Admin only
- **Description**: Create a new branch

#### PUT `/api/admin/branches/:id`
- **Body**: `{ name?: string, code?: string, address?: string, phone?: string, email?: string }`
- **Response**: Updated branch object
- **Auth**: Super Admin only
- **Description**: Update a branch

#### DELETE `/api/admin/branches/:id`
- **Response**: Success message
- **Auth**: Super Admin only
- **Description**: Delete a branch

### 3. Admin - System Settings

#### GET `/api/admin/settings`
- **Response**: `{ hospitalName: string, logo: string }`
- **Auth**: Super Admin only
- **Description**: Get system settings

#### PUT `/api/admin/settings`
- **Body**: `{ hospitalName?: string, logo?: string }`
- **Response**: Updated settings
- **Auth**: Super Admin only
- **Description**: Update system settings

### 4. Enhanced Billing

#### GET `/api/billing/patient/:patientId`
- **Response**: `Bill[]`
- **Auth**: Authenticated users
- **Description**: Get all bills for a specific patient

#### GET `/api/billing/:billId/pdf`
- **Response**: PDF file (blob)
- **Auth**: Authenticated users
- **Description**: Download bill as PDF

### 5. Patient Reports

#### GET `/api/patients/:patientId/report/xml`
- **Response**: XML file (blob)
- **Auth**: Authenticated users
- **Description**: Export patient report as XML

## Database Schema Updates Needed

### Branch Model (if not exists)
```prisma
model Branch {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  name        String
  code        String   @unique
  address     String?
  phone       String?
  email       String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("branches")
}
```

### SystemSettings Model (if not exists)
```prisma
model SystemSettings {
  id           String   @id @default(auto()) @map("_id") @db.ObjectId
  hospitalName String   @default("Hospital Management System")
  logo         String?
  updatedAt    DateTime @updatedAt

  @@map("system_settings")
}
```

## Testing Checklist

### User Management
- [ ] View all users
- [ ] Filter users by role (Doctors, Nurses, etc.)
- [ ] Block a user
- [ ] Unblock a user
- [ ] Verify blocked users cannot login

### Branch Management
- [ ] Create a new branch
- [ ] Edit branch details
- [ ] Delete a branch
- [ ] View branches in sidebar
- [ ] Switch between branches

### System Settings
- [ ] Change hospital name
- [ ] Upload hospital logo
- [ ] Verify changes persist

### Billing
- [ ] View patient-specific bills
- [ ] Generate bill for patient
- [ ] Download bill as PDF
- [ ] View bill summary (total, paid, pending)

### Reports
- [ ] Export patient report as XML
- [ ] Verify XML format is correct

### Access Control
- [ ] Verify only Super Admin can access `/admin`
- [ ] Verify non-admin users are redirected
- [ ] Verify admin link only shows for Super Admin

## Files Created/Modified

### Created Files
- `client/src/pages/admin.tsx`
- `client/src/sections/admin/view/admin-view.tsx`
- `client/src/sections/admin/user-management/user-management.tsx`
- `client/src/sections/admin/branch-management/branch-management.tsx`
- `client/src/sections/admin/system-settings/system-settings.tsx`
- `client/src/sections/billing/patient-bills/patient-bills-view.tsx`
- `client/src/components/admin-guard.tsx`
- `client/src/hooks/use-branches.ts`

### Modified Files
- `client/src/services/api.ts` - Added admin API methods
- `client/src/routes/sections.tsx` - Added admin route
- `client/src/layouts/nav-config-dashboard.tsx` - Added admin link with role check
- `client/src/layouts/dashboard/layout.tsx` - Dynamic branches and role-based nav
- `client/src/contexts/auth-context.tsx` - Added role tracking
- `client/src/sections/billing/view/billing-view.tsx` - Added patient bills tab
- `client/src/sections/patients/patients-table.tsx` - Added XML export button

## Next Steps for Backend

1. Create Admin Controller (`server/src/admin/admin.controller.ts`)
2. Create Admin Service (`server/src/admin/admin.service.ts`)
3. Create Admin Module (`server/src/admin/admin.module.ts`)
4. Add role guards to admin endpoints
5. Implement Branch model and CRUD
6. Implement SystemSettings model
7. Add PDF generation for bills
8. Add XML export for patient reports
9. Add branch filtering to all data queries

## Notes

- All admin features are protected by `AdminGuard` component
- Navigation automatically filters based on user role
- Branches are loaded dynamically and displayed in sidebar
- PDF and XML exports use blob download approach
- All API calls include error handling and fallbacks
