# 🏥 Hospital Management System (HMS)

A comprehensive, production-ready Hospital Management System built with modern technologies.

## 📋 Project Overview

This HMS system provides complete hospital operations management including:
- Patient Management (OPD/IPD)
- Billing System
- Laboratory Management
- Discharge Processing
- Reports & Analytics
- Role-based Access Control

## 🛠️ Technology Stack

### Backend
- **NestJS** - Progressive Node.js framework
- **PostgreSQL** - Relational database
- **Prisma** - Next-generation ORM
- **JWT** - Authentication & Authorization
- **TypeScript** - Type safety

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **ShadCN UI** - Component library
- **React Hook Form + Zod** - Form handling & validation
- **TanStack Table** - Data tables
- **Axios** - HTTP client

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- npm or yarn

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/hms"
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
```

5. Generate Prisma client and run migrations:
```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

6. Start the backend server:
```bash
npm run start:dev
```

Backend will run on `http://localhost:3000`
API Documentation: `http://localhost:3000/api/docs`

### Frontend Setup

1. Navigate to client-next directory:
```bash
cd client-next
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Update `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

5. Start the development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3001`

## 🔐 Default Login Credentials

After seeding the database:
- **Email**: admin@hospital.com
- **Password**: admin123
- **Role**: Super Admin

## 📁 Project Structure

```
management/
├── server/                 # NestJS Backend
│   ├── src/
│   │   ├── auth/          # Authentication module
│   │   ├── patients/     # Patient management
│   │   ├── opd/           # OPD module
│   │   ├── ipd/           # IPD module
│   │   ├── billing/       # Billing system
│   │   ├── laboratory/    # Lab management
│   │   ├── discharge/     # Discharge module
│   │   └── reports/       # Reports & analytics
│   └── prisma/
│       ├── schema.prisma  # Database schema
│       └── seed.ts        # Seed data
│
├── client-next/            # Next.js Frontend
│   ├── src/
│   │   ├── app/           # Next.js app router
│   │   ├── components/    # React components
│   │   └── lib/           # Utilities
│
└── PROJECT_STRUCTURE.md     # Detailed documentation
```

## 🎯 Core Features

### 1. Authentication & Authorization
- JWT-based authentication
- Refresh token rotation
- Role-based access control (RBAC)
- 7 user roles: Super Admin, Receptionist, Doctor, Nurse, Accountant, Lab Technician, Pharmacist

### 2. Patient Management
- Auto-generated UHID
- Complete patient profiles
- Patient search & filters
- Document management
- Insurance/TPA integration

### 3. OPD Management
- Token system
- Doctor consultation
- Prescription management
- OPD billing

### 4. IPD Management
- Admission process
- Bed allocation
- Daily progress notes
- Nursing logs
- Treatment charts

### 5. Billing System
- OPD & IPD billing
- Multiple payment methods
- GST/Tax support
- Partial payments
- Invoice generation

### 6. Laboratory
- Test catalog
- Sample collection
- Result entry
- Report generation

### 7. Discharge
- ICD-10 codes
- Discharge summary
- Certificate generation

### 8. Reports
- Daily collection
- Financial reports
- Statistics
- Data exports

## 📚 API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:3000/api/docs`

## 🗄️ Database

- **Prisma Studio**: `npx prisma studio` (runs on http://localhost:5555)
- **Migrations**: `npx prisma migrate dev`
- **Seed Data**: `npm run prisma:seed`

## 🧪 Development

### Backend Commands
```bash
npm run start:dev    # Development server
npm run build        # Build for production
npm run start:prod   # Production server
npm run test         # Run tests
npm run lint         # Lint code
```

### Frontend Commands
```bash
npm run dev          # Development server
npm run build        # Build for production
npm run start        # Production server
npm run lint         # Lint code
```

## 📝 Notes

- All code follows TypeScript strict mode
- All API endpoints are RESTful
- Database uses proper indexing for performance
- System is designed for horizontal scaling
- Comprehensive validation on all inputs

## 🔒 Security

- Password hashing with bcrypt
- JWT token signing
- Refresh token rotation
- CORS configuration
- Input validation & sanitization
- SQL injection protection (Prisma)
- XSS protection

## 📖 Documentation

For detailed documentation, see:
- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) - Complete system documentation

## 🤝 Contributing

This is a production-ready system. Follow the coding standards and best practices outlined in the project.

## 📄 License

MIT License

---

**Built with ❤️ for healthcare management**
