import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import {
  cleanupDatabase,
} from './helpers/test-helpers';

describe('App E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken: string;
  let refreshToken: string;
  let testPatientId: string;
  let testOPDId: string;
  let testIPDId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.setGlobalPrefix('api');

    prisma = moduleFixture.get<PrismaService>(PrismaService);

    await app.init();
    await cleanupDatabase();
  });

  afterAll(async () => {
    await cleanupDatabase();
    await app.close();
  });

  describe('Health Check', () => {
    it('GET /api/health should return health status', () => {
      return request(app.getHttpServer())
        .get('/api/health')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status', 'ok');
        });
    });
  });

  describe('Authentication', () => {
    it('POST /api/auth/register should create new user', async () => {
      const role = await prisma.role.create({
        data: {
          name: 'Test Role',
          code: 'TEST_ROLE',
        },
      });

      const response = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'test@hospital.com',
          password: 'password123',
          roleCode: 'TEST_ROLE',
        })
        .expect(201);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('user');

      accessToken = response.body.accessToken;
      refreshToken = response.body.refreshToken;
    });

    it('POST /api/auth/login should authenticate user', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'test@hospital.com',
          password: 'password123',
        })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('user');

      accessToken = response.body.accessToken;
    });

    it('POST /api/auth/login should reject invalid credentials', () => {
      return request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'test@hospital.com',
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('POST /api/auth/refresh should refresh access token', () => {
      return request(app.getHttpServer())
        .post('/api/auth/refresh')
        .send({
          refreshToken,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
        });
    });

    it('GET /api/auth/me should return current user', () => {
      return request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('email', 'test@hospital.com');
        });
    });
  });

  describe('Patients', () => {
    it('POST /api/patients should create new patient', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: '1990-01-01',
          gender: 'MALE',
          mobile: '9876543210',
        })
        .expect(201);

      expect(response.body).toHaveProperty('uhid');
      expect(response.body.firstName).toBe('John');
      testPatientId = response.body.id;
    });

    it('GET /api/patients should return paginated patients', () => {
      return request(app.getHttpServer())
        .get('/api/patients')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('meta');
        });
    });

    it('GET /api/patients/:id should return patient details', () => {
      return request(app.getHttpServer())
        .get(`/api/patients/${testPatientId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id', testPatientId);
          expect(res.body).toHaveProperty('opdRecords');
          expect(res.body).toHaveProperty('ipdAdmissions');
        });
    });

    it('GET /api/patients with search should filter patients', () => {
      return request(app.getHttpServer())
        .get('/api/patients?search=John')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeInstanceOf(Array);
        });
    });
  });

  describe('OPD', () => {
    it('POST /api/opd should create OPD record', async () => {
      // Create department
      const dept = await prisma.department.create({
        data: { name: 'General', code: 'GENERAL' },
      });

      // Create staff
      const staff = await prisma.staff.create({
        data: {
          employeeId: `EMP${Date.now()}`,
          firstName: 'Test',
          lastName: 'Doctor',
          mobile: '9876543210',
          gender: 'MALE',
          departmentId: dept.id,
          designation: 'Doctor',
        },
      });

      const role = await prisma.role.findUnique({ where: { code: 'DOCTOR' } }) ||
        await prisma.role.create({
          data: { name: 'Doctor', code: 'DOCTOR' },
        });

      await prisma.user.create({
        data: {
          email: 'doctor@hospital.com',
          password: await bcrypt.hash('password123', 10),
          roleId: role.id,
          staffId: staff.id,
        },
      });

      const response = await request(app.getHttpServer())
        .post('/api/opd')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          patientId: testPatientId,
          doctorId: staff.id,
          chiefComplaint: 'Fever',
          diagnosis: 'Viral Fever',
        })
        .expect(201);

      expect(response.body).toHaveProperty('tokenNumber');
      expect(response.body).toHaveProperty('patient');
      testOPDId = response.body.id;
    });

    it('GET /api/opd should return OPD records', () => {
      return request(app.getHttpServer())
        .get('/api/opd')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
        });
    });

    it('GET /api/opd/:id should return OPD details', () => {
      return request(app.getHttpServer())
        .get(`/api/opd/${testOPDId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id', testOPDId);
        });
    });

    it('POST /api/opd/:id/prescription should add prescription', () => {
      return request(app.getHttpServer())
        .post(`/api/opd/${testOPDId}/prescription`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          medicineName: 'Paracetamol',
          dosage: '500mg',
          frequency: 'Twice daily',
        })
        .expect(201);
    });
  });

  describe('IPD', () => {
    it('POST /api/ipd should create IPD admission', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/ipd')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          patientId: testPatientId,
          admissionType: 'ROUTINE',
          chiefComplaint: 'Chest Pain',
        })
        .expect(201);

      expect(response.body).toHaveProperty('admissionNumber');
      testIPDId = response.body.id;
    });

    it('GET /api/ipd should return IPD admissions', () => {
      return request(app.getHttpServer())
        .get('/api/ipd')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
        });
    });

    it('GET /api/ipd/:id should return IPD details', () => {
      return request(app.getHttpServer())
        .get(`/api/ipd/${testIPDId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id', testIPDId);
        });
    });
  });

  describe('Beds', () => {
    it('GET /api/beds should return all beds', () => {
      return request(app.getHttpServer())
        .get('/api/beds')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeInstanceOf(Array);
        });
    });

    it('GET /api/beds/available should return available beds', () => {
      return request(app.getHttpServer())
        .get('/api/beds/available')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeInstanceOf(Array);
        });
    });
  });

  describe('Billing', () => {
    it('POST /api/billing/opd should create OPD bill', () => {
      return request(app.getHttpServer())
        .post('/api/billing/opd')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          opdRecordId: testOPDId,
          items: [
            {
              itemType: 'CONSULTATION',
              itemName: 'Consultation Fee',
              quantity: 1,
              unitPrice: 500,
            },
          ],
          discount: 0,
          taxRate: 0,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('billNumber');
          expect(res.body).toHaveProperty('finalAmount');
        });
    });

    it('POST /api/billing/payment should process payment', async () => {
      // First create a bill
      const billResponse = await request(app.getHttpServer())
        .post('/api/billing/opd')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          opdRecordId: testOPDId,
          items: [
            {
              itemType: 'CONSULTATION',
              itemName: 'Consultation Fee',
              quantity: 1,
              unitPrice: 500,
            },
          ],
        });

      const billId = billResponse.body.id;

      return request(app.getHttpServer())
        .post('/api/billing/payment')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          billId,
          type: 'OPD',
          amount: 500,
          paymentMethod: 'CASH',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('paymentNumber');
        });
    });
  });

  describe('Laboratory', () => {
    it('GET /api/laboratory/tests should return lab tests', () => {
      return request(app.getHttpServer())
        .get('/api/laboratory/tests')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeInstanceOf(Array);
        });
    });
  });

  describe('Reports', () => {
    it('GET /api/reports/daily-collection should return daily collection', () => {
      return request(app.getHttpServer())
        .get('/api/reports/daily-collection')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('date');
          expect(res.body).toHaveProperty('grandTotal');
        });
    });

    it('GET /api/reports/statistics should return statistics', () => {
      return request(app.getHttpServer())
        .get('/api/reports/statistics')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('opdCount');
          expect(res.body).toHaveProperty('ipdCount');
          expect(res.body).toHaveProperty('totalRevenue');
        });
    });
  });

  describe('Authorization', () => {
    it('should reject requests without token', () => {
      return request(app.getHttpServer())
        .get('/api/patients')
        .expect(401);
    });

    it('should reject requests with invalid token', () => {
      return request(app.getHttpServer())
        .get('/api/patients')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });
});
