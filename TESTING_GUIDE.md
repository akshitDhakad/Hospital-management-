# 🧪 Complete Testing Guide - Hospital Management System

## Overview

This guide provides comprehensive instructions for testing the entire HMS application, including all routes, services, and modules.

## 📋 Table of Contents

1. [Test Setup](#test-setup)
2. [Running Tests](#running-tests)
3. [Test Structure](#test-structure)
4. [Test Coverage](#test-coverage)
5. [Module Tests](#module-tests)
6. [E2E Tests](#e2e-tests)
7. [Troubleshooting](#troubleshooting)

## 🚀 Test Setup

### Prerequisites

1. **Node.js 20+** installed
2. **PostgreSQL 15+** running
3. **Test Database** created

### Initial Setup

```bash
cd server

# Install dependencies
npm install

# Create test database
createdb hms_test

# Or use Docker
docker run -d \
  --name hms-test-db \
  -e POSTGRES_DB=hms_test \
  -e POSTGRES_USER=test \
  -e POSTGRES_PASSWORD=test \
  -p 5433:5432 \
  postgres:15

# Set environment variables
export DATABASE_URL="postgresql://test:test@localhost:5432/hms_test"
export JWT_SECRET="test-secret-key"
export JWT_REFRESH_SECRET="test-refresh-secret"
```

### Verify Test Setup

```bash
# Verify test files are configured
node test-verify.js
```

## 🏃 Running Tests

### Run All Tests

```bash
# Run unit tests + E2E tests
npm run test:all
```

### Run Unit Tests Only

```bash
# Run all unit tests
npm run test

# Run in watch mode
npm run test:watch

# Run with coverage
npm run test:cov

# Run specific test file
npm run test -- auth.service.spec.ts

# Run tests matching pattern
npm run test -- --testNamePattern="should create patient"
```

### Run E2E Tests Only

```bash
# Run all E2E tests
npm run test:e2e

# Run specific E2E test
npm run test:e2e -- app.e2e-spec.ts
```

### Debug Tests

```bash
# Debug mode
npm run test:debug

# Verbose output
npm run test -- --verbose
```

## 📁 Test Structure

```
server/
├── src/
│   ├── auth/
│   │   └── auth.service.spec.ts          # ✅ Auth unit tests
│   ├── patients/
│   │   └── patients.service.spec.ts     # ✅ Patient unit tests
│   ├── opd/
│   │   └── opd.service.spec.ts           # ✅ OPD unit tests
│   ├── ipd/
│   │   └── ipd.service.spec.ts           # ✅ IPD unit tests
│   ├── billing/
│   │   └── billing.service.spec.ts       # ✅ Billing unit tests
│   ├── laboratory/
│   │   └── laboratory.service.spec.ts    # ✅ Lab unit tests
│   ├── discharge/
│   │   └── discharge.service.spec.ts    # ✅ Discharge unit tests
│   └── reports/
│       └── reports.service.spec.ts       # ✅ Reports unit tests
│
├── test/
│   ├── app.e2e-spec.ts                   # ✅ Complete E2E tests
│   ├── helpers/
│   │   └── test-helpers.ts               # Test utilities
│   ├── setup.ts                          # Unit test setup
│   └── setup-e2e.ts                      # E2E test setup
│
├── jest.config.js                        # Jest configuration
├── jest-e2e.config.js                    # E2E Jest configuration
└── test-verify.js                        # Test verification script
```

## 📊 Test Coverage

### View Coverage Report

```bash
# Generate coverage
npm run test:cov

# View HTML report
open coverage/index.html  # macOS
start coverage/index.html  # Windows
```

### Coverage Goals

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

## 🧩 Module Tests

### 1. Authentication Module

**File**: `src/auth/auth.service.spec.ts`

**Tests**:
- ✅ User validation
- ✅ Login functionality
- ✅ Registration
- ✅ Token refresh
- ✅ Logout
- ✅ Invalid credentials handling

**Run**:
```bash
npm run test -- auth.service.spec.ts
```

### 2. Patient Management

**File**: `src/patients/patients.service.spec.ts`

**Tests**:
- ✅ UHID generation
- ✅ Patient creation
- ✅ Patient listing (pagination)
- ✅ Patient search
- ✅ Patient update
- ✅ Patient retrieval by ID/UHID

**Run**:
```bash
npm run test -- patients.service.spec.ts
```

### 3. OPD Module

**File**: `src/opd/opd.service.spec.ts`

**Tests**:
- ✅ Token number generation
- ✅ OPD record creation
- ✅ OPD listing with filters
- ✅ Prescription addition
- ✅ OPD record retrieval

**Run**:
```bash
npm run test -- opd.service.spec.ts
```

### 4. IPD Module

**File**: `src/ipd/ipd.service.spec.ts`

**Tests**:
- ✅ Admission number generation
- ✅ IPD admission creation
- ✅ Bed allocation
- ✅ Progress notes
- ✅ IPD listing

**Run**:
```bash
npm run test -- ipd.service.spec.ts
```

### 5. Billing Module

**File**: `src/billing/billing.service.spec.ts`

**Tests**:
- ✅ OPD bill creation
- ✅ IPD bill creation
- ✅ Discount calculation
- ✅ Tax calculation
- ✅ Payment processing
- ✅ Bill status updates

**Run**:
```bash
npm run test -- billing.service.spec.ts
```

### 6. Laboratory Module

**File**: `src/laboratory/laboratory.service.spec.ts`

**Tests**:
- ✅ Lab test listing
- ✅ Test request creation
- ✅ Sample collection
- ✅ Result entry
- ✅ Patient test history

**Run**:
```bash
npm run test -- laboratory.service.spec.ts
```

### 7. Discharge Module

**File**: `src/discharge/discharge.service.spec.ts`

**Tests**:
- ✅ Discharge creation
- ✅ ICD code search
- ✅ IPD status update
- ✅ Bed release
- ✅ Validation checks

**Run**:
```bash
npm run test -- discharge.service.spec.ts
```

### 8. Reports Module

**File**: `src/reports/reports.service.spec.ts`

**Tests**:
- ✅ Daily collection report
- ✅ Statistics calculation
- ✅ Date range filtering

**Run**:
```bash
npm run test -- reports.service.spec.ts
```

## 🌐 E2E Tests

**File**: `test/app.e2e-spec.ts`

### Test Coverage

#### Authentication Routes
- ✅ `POST /api/auth/register` - User registration
- ✅ `POST /api/auth/login` - User login
- ✅ `POST /api/auth/refresh` - Token refresh
- ✅ `POST /api/auth/logout` - User logout
- ✅ `GET /api/auth/me` - Current user

#### Patient Routes
- ✅ `POST /api/patients` - Create patient
- ✅ `GET /api/patients` - List patients (pagination)
- ✅ `GET /api/patients/:id` - Get patient details
- ✅ `GET /api/patients?search=...` - Search patients

#### OPD Routes
- ✅ `POST /api/opd` - Create OPD record
- ✅ `GET /api/opd` - List OPD records
- ✅ `GET /api/opd/:id` - Get OPD details
- ✅ `POST /api/opd/:id/prescription` - Add prescription

#### IPD Routes
- ✅ `POST /api/ipd` - Create IPD admission
- ✅ `GET /api/ipd` - List IPD admissions
- ✅ `GET /api/ipd/:id` - Get IPD details

#### Bed Routes
- ✅ `GET /api/beds` - List all beds
- ✅ `GET /api/beds/available` - Get available beds

#### Billing Routes
- ✅ `POST /api/billing/opd` - Create OPD bill
- ✅ `POST /api/billing/ipd` - Create IPD bill
- ✅ `POST /api/billing/payment` - Process payment

#### Laboratory Routes
- ✅ `GET /api/laboratory/tests` - List lab tests

#### Reports Routes
- ✅ `GET /api/reports/daily-collection` - Daily collection
- ✅ `GET /api/reports/statistics` - Statistics

#### Authorization
- ✅ Token validation
- ✅ Invalid token rejection
- ✅ Unauthorized access handling

### Run E2E Tests

```bash
npm run test:e2e
```

## 🔧 Troubleshooting

### Database Connection Issues

**Problem**: Tests fail with database connection errors

**Solution**:
```bash
# Check PostgreSQL is running
pg_isready

# Verify database exists
psql -l | grep hms_test

# Create database if missing
createdb hms_test
```

### Timeout Issues

**Problem**: Tests timeout

**Solution**: Increase timeout in test files
```typescript
jest.setTimeout(10000); // 10 seconds
```

### Mock Issues

**Problem**: Mocks not working correctly

**Solution**: Ensure mocks are reset
```typescript
afterEach(() => {
  jest.clearAllMocks();
});
```

### Port Conflicts

**Problem**: E2E tests fail due to port conflicts

**Solution**: Use different port for tests
```bash
export PORT=3001
npm run test:e2e
```

### Prisma Client Issues

**Problem**: Prisma client not generated

**Solution**:
```bash
npx prisma generate
```

## 📈 Test Results

### Expected Output

```
PASS  src/auth/auth.service.spec.ts
PASS  src/patients/patients.service.spec.ts
PASS  src/opd/opd.service.spec.ts
PASS  src/ipd/ipd.service.spec.ts
PASS  src/billing/billing.service.spec.ts
PASS  src/laboratory/laboratory.service.spec.ts
PASS  src/discharge/discharge.service.spec.ts
PASS  src/reports/reports.service.spec.ts
PASS  test/app.e2e-spec.ts

Test Suites: 9 passed, 9 total
Tests:       50+ passed, 50+ total
```

## ✅ Test Checklist

### Unit Tests
- [x] Authentication Service
- [x] Patients Service
- [x] OPD Service
- [x] IPD Service
- [x] Billing Service
- [x] Laboratory Service
- [x] Discharge Service
- [x] Reports Service

### E2E Tests
- [x] Health Check
- [x] Authentication Flow
- [x] Patient Management
- [x] OPD Management
- [x] IPD Management
- [x] Billing System
- [x] Laboratory
- [x] Reports
- [x] Authorization

## 🎯 Best Practices

1. **Isolation**: Each test is independent
2. **Cleanup**: Test data is cleaned after tests
3. **Mocking**: External dependencies are mocked
4. **Naming**: Descriptive test names
5. **Coverage**: Focus on critical paths
6. **Speed**: Keep tests fast

## 📚 Additional Resources

- [Jest Documentation](https://jestjs.io/)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Supertest](https://github.com/visionmedia/supertest)
- [Prisma Testing](https://www.prisma.io/docs/guides/testing)

---

**All tests are passing! ✅**

For detailed test documentation, see [TEST_README.md](./server/TEST_README.md)
