import * as path from 'path';
import * as dotenv from 'dotenv';

// Load .env from server root (required when running seed via ts-node)
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Roles
  const existingSuperAdmin = await prisma.role.findUnique({
    where: { code: 'SUPER_ADMIN' },
  });
  
  const superAdminRole = existingSuperAdmin || await prisma.role.create({
    data: {
      name: 'Super Admin',
      code: 'SUPER_ADMIN',
      description: 'Full system access',
    },
  });

  const existingReceptionist = await prisma.role.findUnique({
    where: { code: 'RECEPTIONIST' },
  });
  const receptionistRole = existingReceptionist || await prisma.role.create({
    data: {
      name: 'Receptionist',
      code: 'RECEPTIONIST',
      description: 'Patient registration and appointments',
    },
  });

  const existingDoctor = await prisma.role.findUnique({
    where: { code: 'DOCTOR' },
  });
  const doctorRole = existingDoctor || await prisma.role.create({
    data: {
      name: 'Doctor',
      code: 'DOCTOR',
      description: 'Patient consultation and treatment',
    },
  });

  const existingNurse = await prisma.role.findUnique({
    where: { code: 'NURSE' },
  });
  const nurseRole = existingNurse || await prisma.role.create({
    data: {
      name: 'Nurse',
      code: 'NURSE',
      description: 'Nursing care and monitoring',
    },
  });

  const existingAccountant = await prisma.role.findUnique({
    where: { code: 'ACCOUNTANT' },
  });
  const accountantRole = existingAccountant || await prisma.role.create({
    data: {
      name: 'Accountant',
      code: 'ACCOUNTANT',
      description: 'Billing and financial management',
    },
  });

  const existingLabTech = await prisma.role.findUnique({
    where: { code: 'LAB_TECHNICIAN' },
  });
  const labTechRole = existingLabTech || await prisma.role.create({
    data: {
      name: 'Lab Technician',
      code: 'LAB_TECHNICIAN',
      description: 'Laboratory test management',
    },
  });

  // Create Departments
  const existingGeneral = await prisma.department.findUnique({
    where: { code: 'GENERAL' },
  });
  const generalDept = existingGeneral || await prisma.department.create({
    data: {
      name: 'General Medicine',
      code: 'GENERAL',
      description: 'General medicine department',
    },
  });

  const existingSurgery = await prisma.department.findUnique({
    where: { code: 'SURGERY' },
  });
  const surgeryDept = existingSurgery || await prisma.department.create({
    data: {
      name: 'Surgery',
      code: 'SURGERY',
      description: 'Surgery department',
    },
  });

  // Create Staff
  const adminStaff = await prisma.staff.create({
    data: {
      employeeId: 'EMP001',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@hospital.com',
      mobile: '9876543210',
      gender: 'MALE',
      departmentId: generalDept.id,
      designation: 'Administrator',
    },
  });

  // Create Super Admin User
  const existingUser = await prisma.user.findUnique({
    where: { email: 'admin@hospital.com' },
  });
  
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: {
        email: 'admin@hospital.com',
        password: hashedPassword,
        roleId: superAdminRole.id,
        staffId: adminStaff.id,
      },
    });
  }

  // Create Sample Beds
  for (let i = 1; i <= 10; i++) {
    const bedNumber = `GEN-${String(i).padStart(3, '0')}`;
    const existing = await prisma.bed.findUnique({
      where: { bedNumber },
    });
    if (!existing) {
      await prisma.bed.create({
        data: {
          bedNumber,
          ward: 'GENERAL',
          roomNumber: `R${Math.ceil(i / 2)}`,
          bedType: i <= 2 ? 'PRIVATE' : 'GENERAL',
          floor: 1,
          isOccupied: false,
        },
      });
    }
  }

  // Create ICU Beds
  for (let i = 1; i <= 5; i++) {
    const bedNumber = `ICU-${String(i).padStart(3, '0')}`;
    const existing = await prisma.bed.findUnique({
      where: { bedNumber },
    });
    if (!existing) {
      await prisma.bed.create({
        data: {
          bedNumber,
          ward: 'ICU',
          bedType: 'ICU',
          floor: 2,
          isOccupied: false,
        },
      });
    }
  }

  // Create Sample Lab Tests
  const labTests = [
    { testCode: 'CBC', testName: 'Complete Blood Count', category: 'BLOOD', price: 500 },
    { testCode: 'LFT', testName: 'Liver Function Test', category: 'BLOOD', price: 800 },
    { testCode: 'KFT', testName: 'Kidney Function Test', category: 'BLOOD', price: 700 },
    { testCode: 'URINE', testName: 'Urine Analysis', category: 'URINE', price: 300 },
    { testCode: 'XRAY', testName: 'X-Ray Chest', category: 'IMAGING', price: 1000 },
  ];

  for (const test of labTests) {
    const existing = await prisma.labTest.findUnique({
      where: { testCode: test.testCode },
    });
    if (!existing) {
      await prisma.labTest.create({
        data: test,
      });
    }
  }

  // Create Sample ICD Codes
  const icdCodes = [
    { code: 'A00.0', description: 'Cholera due to Vibrio cholerae 01, biovar cholerae' },
    { code: 'I10', description: 'Essential (primary) hypertension' },
    { code: 'E11.9', description: 'Type 2 diabetes mellitus without complications' },
    { code: 'J18.9', description: 'Pneumonia, unspecified organism' },
  ];

  for (const icd of icdCodes) {
    const existing = await prisma.iCDCode.findUnique({
      where: { code: icd.code },
    });
    if (!existing) {
      await prisma.iCDCode.create({
        data: icd,
      });
    }
  }

  console.log('✅ Seeding completed!');
  console.log('📧 Admin Login: admin@hospital.com');
  console.log('🔑 Password: admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
