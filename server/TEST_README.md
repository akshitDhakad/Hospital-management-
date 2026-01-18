# 🧪 Testing Guide - Hospital Management System

This document provides comprehensive information about testing the HMS application.

## 📋 Test Structure

```
server/
├── src/
│   └── **/*.spec.ts          # Unit tests
├── test/
│   ├── app.e2e-spec.ts       # E2E tests
│   ├── helpers/
│   │   └── test-helpers.ts   # Test utilities
│   └── setup*.ts             # Test configuration
└── coverage/                 # Coverage reports
```

## 🚀 Running Tests

### Run All Tests
```bash
npm run test:all
```

### Run Unit Tests Only
```bash
npm run test
```

### Run E2E Tests Only
```bash
npm run test:e2e
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests with Coverage
```bash
npm run test:cov
```

### Run Specific Test File
```bash
npm run test -- auth.service.spec.ts
```

## 📊 Test Coverage

After running tests with coverage, view the report:
```bash
open coverage/index.html  # macOS
start coverage/index.html  # Windows
```

## 🧩 Test Categories

### 1. Unit Tests
- **Location**: `src/**/*.spec.ts`
- **Purpose**: Test individual services, controllers, and utilities in isolation
- **Examples**:
  - `auth.service.spec.ts` - Authentication logic
  - `patients.service.spec.ts` - Patient management
  - `billing.service.spec.ts` - Billing calculations

### 2. E2E Tests
- **Location**: `test/*.e2e-spec.ts`
- **Purpose**: Test complete API endpoints and workflows
- **Examples**:
  - Authentication flow
  - Patient registration → OPD → Billing
  - IPD admission → Treatment → Discharge

## 📝 Writing Tests

### Unit Test Example

```typescript
describe('PatientsService', () => {
  let service: PatientsService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientsService,
        {
          provide: PrismaService,
          useValue: {
            patient: {
              create: jest.fn(),
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<PatientsService>(PatientsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should create patient', async () => {
    const mockPatient = { id: '1', uhid: 'UHID2024000001' };
    (prismaService.patient.create as jest.Mock).mockResolvedValue(mockPatient);

    const result = await service.create({ /* ... */ });
    expect(result).toBeDefined();
  });
});
```

### E2E Test Example

```typescript
describe('Patients E2E', () => {
  it('POST /api/patients should create patient', () => {
    return request(app.getHttpServer())
      .post('/api/patients')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        firstName: 'John',
        lastName: 'Doe',
        // ...
      })
      .expect(201);
  });
});
```

## 🔧 Test Configuration

### Environment Variables
Tests use separate environment variables:
- `DATABASE_URL` - Test database connection
- `JWT_SECRET` - Test JWT secret
- `JWT_REFRESH_SECRET` - Test refresh token secret

### Database Setup
E2E tests require a test database. Ensure PostgreSQL is running:

```bash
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
```

## ✅ Test Checklist

### Authentication Module
- [x] User login
- [x] User registration
- [x] Token refresh
- [x] Logout
- [x] Invalid credentials handling

### Patient Management
- [x] Create patient
- [x] List patients (pagination)
- [x] Get patient by ID
- [x] Search patients
- [x] Update patient

### OPD Module
- [x] Create OPD record
- [x] Generate token number
- [x] Add prescription
- [x] List OPD records

### IPD Module
- [x] Create IPD admission
- [x] Allocate bed
- [x] Add progress notes
- [x] List IPD admissions

### Billing Module
- [x] Create OPD bill
- [x] Create IPD bill
- [x] Process payment
- [x] Calculate discount and tax

### Laboratory Module
- [x] List lab tests
- [x] Create test request
- [x] Update sample collection
- [x] Enter test result

### Discharge Module
- [x] Create discharge
- [x] Search ICD codes
- [x] Update IPD status

### Reports Module
- [x] Daily collection report
- [x] Statistics report

## 🐛 Debugging Tests

### Run Single Test
```bash
npm run test -- --testNamePattern="should create patient"
```

### Debug Mode
```bash
npm run test:debug
```

### Verbose Output
```bash
npm run test -- --verbose
```

## 📈 Coverage Goals

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

## 🔍 Common Issues

### Database Connection
If tests fail with database errors:
1. Ensure PostgreSQL is running
2. Check `DATABASE_URL` environment variable
3. Verify database exists: `psql -l | grep hms_test`

### Timeout Issues
Increase timeout in test files:
```typescript
jest.setTimeout(10000); // 10 seconds
```

### Mock Issues
Ensure mocks are reset between tests:
```typescript
afterEach(() => {
  jest.clearAllMocks();
});
```

## 🎯 Best Practices

1. **Isolation**: Each test should be independent
2. **Cleanup**: Clean up test data after tests
3. **Mocking**: Mock external dependencies
4. **Naming**: Use descriptive test names
5. **Coverage**: Aim for high coverage but focus on critical paths
6. **Speed**: Keep tests fast (< 5s for unit tests)

## 📚 Additional Resources

- [Jest Documentation](https://jestjs.io/)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Supertest](https://github.com/visionmedia/supertest)

---

**Happy Testing! 🎉**
