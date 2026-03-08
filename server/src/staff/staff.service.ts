import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StaffService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.staff.findMany({
      include: {
        department: true,
        users: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  /**
   * Returns all staff who are doctors (by role or designation), active or not.
   * Lazy-creates Staff for Users with role Doctor who have no Staff record so they appear in OPD dropdown.
   */
  async findDoctors() {
    const doctorRole = await this.prisma.role.findUnique({
      where: { code: 'DOCTOR' },
    });
    if (doctorRole) {
      const usersWithoutStaff = await this.prisma.user.findMany({
        where: { roleId: doctorRole.id, staffId: null },
        select: { id: true, email: true },
      });
      const department = await this.prisma.department.findFirst({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      });
      if (department) {
        for (const user of usersWithoutStaff) {
          const employeeId = await this.generateUniqueEmployeeId(user.id);
          const namePart = user.email.split('@')[0] || 'doctor';
          const firstName = namePart.charAt(0).toUpperCase() + namePart.slice(1).toLowerCase();
          const newStaff = await this.prisma.staff.create({
            data: {
              employeeId,
              firstName,
              lastName: 'Doctor',
              mobile: 'N/A',
              gender: 'OTHER',
              departmentId: department.id,
              designation: 'DOCTOR',
            },
          });
          await this.prisma.user.update({
            where: { id: user.id },
            data: { staffId: newStaff.id },
          });
        }
      }
    }

    return this.prisma.staff.findMany({
      where: {
        OR: [
          { designation: { contains: 'doctor', mode: 'insensitive' } },
          { users: { some: { role: { code: 'DOCTOR' } } } },
        ],
      },
      include: {
        department: true,
        users: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });
  }

  private async generateUniqueEmployeeId(prefixId: string): Promise<string> {
    const suffix = prefixId.slice(-8).replace(/^0+/, '') || '0';
    let employeeId = `DOC-${suffix}`;
    let attempt = 0;
    while (await this.prisma.staff.findUnique({ where: { employeeId } })) {
      attempt += 1;
      employeeId = `DOC-${suffix}-${attempt}`;
    }
    return employeeId;
  }

  async findOne(id: string) {
    return this.prisma.staff.findUnique({
      where: { id },
      include: {
        department: true,
        users: {
          include: {
            role: true,
          },
        },
      },
    });
  }
}
