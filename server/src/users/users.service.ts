import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { staff: true, role: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.email !== undefined) {
      const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (existing && existing.id !== userId) {
        throw new ForbiddenException('Email already in use');
      }
      await this.prisma.user.update({
        where: { id: userId },
        data: { email: dto.email.trim() },
      });
    }

    let staffId = user.staffId;

    // If user has no Staff record but is sending profile fields, create one so data persists
    if (!staffId && this.hasStaffProfileData(dto)) {
      const department = await this.prisma.department.findFirst({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      });
      if (!department) {
        throw new NotFoundException('No department found. Please create a department first.');
      }
      const employeeId = await this.generateUniqueEmployeeId(userId);
      const designation = user.role?.code ?? 'STAFF';
      const newStaff = await this.prisma.staff.create({
        data: {
          employeeId,
          firstName: (dto.firstName ?? '').trim() || 'User',
          lastName: (dto.lastName ?? '').trim() || 'Profile',
          mobile: (dto.mobile ?? '').trim() || 'N/A',
          gender: (dto.gender && ['MALE', 'FEMALE', 'OTHER'].includes(dto.gender)) ? dto.gender : 'OTHER',
          departmentId: department.id,
          designation,
          email: dto.email ? String(dto.email).trim() : null,
          address: dto.address ? String(dto.address).trim() : null,
          qualification: dto.qualification ? String(dto.qualification).trim() : null,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
        },
      });
      staffId = newStaff.id;
      await this.prisma.user.update({
        where: { id: userId },
        data: { staffId },
      });
    }

    if (staffId) {
      const staffData: Record<string, unknown> = {};
      if (dto.firstName !== undefined) staffData.firstName = String(dto.firstName).trim();
      if (dto.lastName !== undefined) staffData.lastName = String(dto.lastName).trim();
      if (dto.mobile !== undefined) staffData.mobile = String(dto.mobile).trim();
      if (dto.address !== undefined) staffData.address = String(dto.address).trim() || null;
      if (dto.qualification !== undefined) staffData.qualification = String(dto.qualification).trim() || null;
      if (dto.gender !== undefined && dto.gender !== '') staffData.gender = dto.gender;
      if (dto.dateOfBirth !== undefined)
        staffData.dateOfBirth = dto.dateOfBirth ? new Date(dto.dateOfBirth) : null;
      if (dto.email !== undefined) staffData.email = String(dto.email).trim() || null;

      if (Object.keys(staffData).length > 0) {
        await this.prisma.staff.update({
          where: { id: staffId },
          data: staffData,
        });
      }
    }

    return this.findOne(userId);
  }

  private hasStaffProfileData(dto: UpdateProfileDto): boolean {
    return (
      (dto.firstName !== undefined && dto.firstName !== '') ||
      (dto.lastName !== undefined && dto.lastName !== '') ||
      (dto.mobile !== undefined && dto.mobile !== '') ||
      (dto.gender !== undefined && dto.gender !== '') ||
      (dto.dateOfBirth !== undefined && dto.dateOfBirth !== '') ||
      (dto.address !== undefined && dto.address !== '') ||
      (dto.qualification !== undefined && dto.qualification !== '')
    );
  }

  private async generateUniqueEmployeeId(userId: string): Promise<string> {
    const suffix = userId.slice(-8).replace(/^0+/, '') || '0';
    const base = `USR-${suffix}`;
    let employeeId = base;
    let attempt = 0;
    while (await this.prisma.staff.findUnique({ where: { employeeId } })) {
      attempt += 1;
      employeeId = `${base}-${attempt}`;
    }
    return employeeId;
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
        staff: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...result } = user;
    return result;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
        staff: true,
      },
    });
  }
}
