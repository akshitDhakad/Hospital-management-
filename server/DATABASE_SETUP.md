# 🗄️ Database Setup Guide - MongoDB

This guide will help you set up the MongoDB database for the Hospital Management System.

## 📋 Prerequisites

- Node.js (v20 or higher)
- MongoDB (v6.0 or higher) OR MongoDB Atlas account
- npm or yarn

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Set Up Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and update the DATABASE_URL
# For local MongoDB:
DATABASE_URL="mongodb://localhost:27017/hms_db"

# For MongoDB Atlas:
DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/hms_db?retryWrites=true&w=majority"
```

### 3. Set Up MongoDB

#### Option A: Local MongoDB Installation

**Windows:**
1. Download MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install MongoDB Community Server
3. Start MongoDB service (usually starts automatically)

**macOS:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt-get install mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

#### Option B: Docker MongoDB

```bash
# Run MongoDB in Docker
docker run --name hms-mongodb \
  -p 27017:27017 \
  -d mongo:latest

# Then use: DATABASE_URL="mongodb://localhost:27017/hms_db"
```

#### Option C: MongoDB Atlas (Cloud)

1. Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string
4. Update `DATABASE_URL` in `.env`

### 4. Run Database Setup

```bash
# Generate Prisma Client
npm run prisma:generate

# MongoDB doesn't use migrations like PostgreSQL
# Instead, Prisma will create collections on first use

# Seed initial data (roles, admin user, departments, etc.)
npm run prisma:seed
```

This will create:
- ✅ All roles (Super Admin, Receptionist, Doctor, Nurse, etc.)
- ✅ Admin user (email: `admin@hospital.com`, password: `admin123`)
- ✅ Sample departments
- ✅ Sample beds (General and ICU)
- ✅ Sample lab tests
- ✅ Sample ICD codes

### 5. Verify Database Setup

```bash
# Open Prisma Studio to view your database
npm run prisma:studio
```

This opens a web interface at `http://localhost:5555` where you can:
- View all collections
- Browse data
- Edit records
- Test queries

## 📊 Database Schema Overview

The database includes the following main modules:

### Authentication & Authorization
- `users` - User accounts
- `roles` - User roles (Super Admin, Receptionist, Doctor, etc.)
- `permissions` - System permissions
- `role_permissions` - Role-permission mappings
- `refresh_tokens` - JWT refresh tokens

### Staff Management
- `staff` - Hospital staff members
- `departments` - Hospital departments

### Patient Management
- `patients` - Patient records
- `patient_documents` - Patient documents
- `patient_insurance` - Insurance information

### OPD Module
- `opd_records` - Outpatient records
- `prescriptions` - Prescriptions

### IPD Module
- `ipd_admissions` - Inpatient admissions
- `beds` - Hospital beds
- `bed_allocations` - Bed assignments
- `daily_progress` - Daily patient progress
- `nursing_logs` - Nursing care logs
- `treatment_charts` - Treatment charts

### Billing Module
- `opd_bills` - OPD bills
- `ipd_bills` - IPD bills
- `bill_items` - Bill line items
- `payments` - Payment records

### Laboratory Module
- `lab_tests` - Lab test catalog
- `lab_test_requests` - Test requests
- `lab_results` - Test results

### Discharge Module
- `discharges` - Discharge records
- `icd_codes` - ICD diagnosis codes
- `discharge_diagnoses` - Discharge diagnoses

## 🔧 Common Commands

```bash
# Generate Prisma Client (after schema changes)
npm run prisma:generate

# MongoDB doesn't use migrations
# Collections are created automatically on first use

# View database in browser
npm run prisma:studio

# Seed database
npm run prisma:seed

# Reset database (⚠️ WARNING: Deletes all data)
# Use MongoDB Compass or mongo shell to drop database
```

## 🔄 MongoDB vs PostgreSQL Differences

### Key Changes:
1. **ID Types**: Changed from `uuid()` to `@default(auto()) @map("_id") @db.ObjectId`
2. **Decimal Types**: Changed from `@db.Decimal` to `Float` (MongoDB doesn't support Decimal)
3. **No Migrations**: MongoDB doesn't use migrations - collections are created on first use
4. **Connection String**: Format is `mongodb://host:port/database` instead of PostgreSQL format

### Benefits of MongoDB:
- ✅ Flexible schema (easy to add fields)
- ✅ Native JSON support
- ✅ Horizontal scaling
- ✅ No migrations needed
- ✅ Fast development

## 🐳 Docker Setup

### Using Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:latest
    container_name: hms-mongodb
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_DATABASE: hms_db
    volumes:
      - mongodb_data:/data/db

volumes:
  mongodb_data:
```

Then run:
```bash
docker-compose up -d
```

## 📝 Default Admin Credentials

After seeding:
- **Email**: `admin@hospital.com`
- **Password**: `admin123`
- **Role**: Super Admin

⚠️ **Important**: Change the admin password in production!

## 🛠️ Troubleshooting

### Connection Error
- Check MongoDB is running: `mongosh --eval "db.version()"`
- Verify DATABASE_URL in `.env`
- Check firewall/port 27017 is open

### Prisma Client Issues
- Run `npm run prisma:generate` after schema changes
- Delete `node_modules/.prisma` and regenerate if needed

### Seed Errors
- Ensure MongoDB is running
- Check for duplicate data
- Verify role codes match schema

## 📚 Additional Resources

- [Prisma MongoDB Documentation](https://www.prisma.io/docs/concepts/database-connectors/mongodb)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)

---

**Need Help?** Check the main README or open an issue.
