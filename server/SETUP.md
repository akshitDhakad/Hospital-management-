# 🚀 Hospital Management System - Setup Guide

Complete setup guide for the HMS backend server.

## 📋 Prerequisites

- **Node.js** v20 or higher
- **MongoDB** v6.0 or higher (or MongoDB Atlas account)
- **npm** or **yarn**

## 🔧 Installation Steps

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Environment Configuration

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and configure:
# - DATABASE_URL (PostgreSQL connection string)
# - JWT_SECRET and JWT_REFRESH_SECRET (generate strong random strings)
# - PORT (default: 3001)
```

### 3. Database Setup

#### Set Up MongoDB

**Option A: Local MongoDB**
- Install MongoDB Community Server
- Start MongoDB service
- Connection string: `mongodb://localhost:27017/hms_db`

**Option B: Docker**
```bash
docker run --name hms-mongodb -p 27017:27017 -d mongo:latest
```

**Option C: MongoDB Atlas (Cloud)**
- Sign up at mongodb.com/cloud/atlas
- Create free cluster
- Get connection string

#### Initialize Database

```bash
# Generate Prisma Client
npm run prisma:generate

# MongoDB doesn't use migrations - collections are created automatically
# Just run the seed script to populate initial data
```

#### Seed Initial Data

```bash
# Seed roles, admin user, departments, beds, etc.
npm run prisma:seed
```

**Default Admin Credentials:**
- Email: `admin@hospital.com`
- Password: `admin123`

### 4. Start Development Server

```bash
npm run start:dev
```

Server will start at `http://localhost:3001`

### 5. API Documentation

Once server is running, visit:
- Swagger UI: `http://localhost:3001/api/docs`

## 📁 Project Structure

```
server/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding script
├── src/
│   ├── auth/              # Authentication module
│   ├── users/             # User management
│   ├── patients/          # Patient management
│   ├── opd/               # OPD module
│   ├── ipd/               # IPD module
│   ├── billing/           # Billing module
│   ├── laboratory/        # Laboratory module
│   ├── discharge/         # Discharge module
│   ├── staff/             # Staff management
│   ├── roles/             # Role management
│   ├── reports/            # Reports module
│   ├── config/            # Configuration files
│   └── prisma/            # Prisma service
└── test/                  # Test files
```

## 🔐 Environment Variables

See `.env.example` for all required environment variables:

- `DATABASE_URL` - MongoDB connection string (format: `mongodb://host:port/database`)
- `JWT_SECRET` - JWT signing secret
- `JWT_REFRESH_SECRET` - Refresh token secret
- `PORT` - Server port (default: 3001)
- `CORS_ORIGIN` - Allowed CORS origin

## 🗄️ Database Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# MongoDB doesn't use migrations
# Collections are created automatically on first use

# Open Prisma Studio (database GUI)
npm run prisma:studio

# Seed database
npm run prisma:seed

# Reset database (⚠️ deletes all data)
# Use MongoDB Compass or mongo shell to drop database
```

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run E2E tests
npm run test:e2e

# Run all tests
npm run test:all

# Test coverage
npm run test:cov
```

## 🐳 Docker Setup (Optional)

### Using Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: hms_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Then run:
```bash
docker-compose up -d
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `POST /api/auth/me` - Get current user

### Patients
- `GET /api/patients` - List patients
- `POST /api/patients` - Create patient
- `GET /api/patients/:id` - Get patient details
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### OPD
- `GET /api/opd` - List OPD records
- `POST /api/opd` - Create OPD record
- `GET /api/opd/:id` - Get OPD record

### IPD
- `GET /api/ipd` - List IPD admissions
- `POST /api/ipd` - Create IPD admission
- `GET /api/ipd/:id` - Get IPD admission

### Billing
- `GET /api/billing` - List bills
- `POST /api/billing` - Create bill
- `POST /api/billing/:id/pay` - Process payment

### Laboratory
- `GET /api/laboratory/tests` - List lab tests
- `POST /api/laboratory/requests` - Create test request
- `GET /api/laboratory/requests` - List test requests

See Swagger UI for complete API documentation.

## 🛠️ Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL format
- Ensure database exists

### Migration Issues
- Run `npm run prisma:generate` first
- Check Prisma schema syntax
- Verify database permissions

### Port Already in Use
- Change PORT in `.env`
- Or kill process using port 3001

## 📖 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

**Ready to start?** Follow the steps above and you'll be up and running in minutes! 🚀
