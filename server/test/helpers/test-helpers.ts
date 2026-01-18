import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

export const prisma = new PrismaClient();

export async function createTestUser(email = 'test@hospital.com', roleCode = 'RECEPTIONIST') {
  // Create or get role
  let role = await prisma.role.findUnique({ where: { code: roleCode } });
  if (!role) {
    role = await prisma.role.create({
      data: {
        name: roleCode,
        code: roleCode,
      },
    });
  }

  // Create user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      roleId: role.id,
    },
    include: {
      role: true,
    },
  });

  return user;
}

export async function createTestPatient() {
  const year = new Date().getFullYear();
  const count = await prisma.patient.count({
    where: {
      uhid: {
        startsWith: `UHID${year}`,
      },
    },
  });
  const uhid = `UHID${year}${String(count + 1).padStart(6, '0')}`;

  return prisma.patient.create({
    data: {
      uhid,
      firstName: 'Test',
      lastName: 'Patient',
      dateOfBirth: new Date('1990-01-01'),
      gender: 'MALE',
      mobile: '9876543210',
    },
  });
}

export async function createTestStaff() {
  const dept = await prisma.department.findFirst() || await prisma.department.create({
    data: {
      name: 'Test Department',
      code: 'TEST',
    },
  });

  return prisma.staff.create({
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
}

export async function createTestBed() {
  return prisma.bed.create({
    data: {
      bedNumber: `TEST-${Date.now()}`,
      ward: 'GENERAL',
      bedType: 'GENERAL',
      isOccupied: false,
    },
  });
}

export async function cleanupDatabase() {
  // Delete in reverse order of dependencies
  await prisma.payment.deleteMany();
  await prisma.billItem.deleteMany();
  await prisma.iPDBill.deleteMany();
  await prisma.oPDBill.deleteMany();
  await prisma.dischargeDiagnosis.deleteMany();
  await prisma.discharge.deleteMany();
  await prisma.labResult.deleteMany();
  await prisma.labTestRequest.deleteMany();
  await prisma.treatmentChart.deleteMany();
  await prisma.nursingLog.deleteMany();
  await prisma.dailyProgress.deleteMany();
  await prisma.bedAllocation.deleteMany();
  await prisma.iPDAdmission.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.oPDRecord.deleteMany();
  await prisma.patientDocument.deleteMany();
  await prisma.patientInsurance.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.bed.deleteMany();
  await prisma.labTest.deleteMany();
  await prisma.iCDCode.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.department.deleteMany();
}
