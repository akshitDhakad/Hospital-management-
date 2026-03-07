import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { staff: true },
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

    if (user.staffId) {
      const staffData: Record<string, unknown> = {};
      if (dto.firstName !== undefined) staffData.firstName = dto.firstName.trim();
      if (dto.lastName !== undefined) staffData.lastName = dto.lastName.trim();
      if (dto.mobile !== undefined) staffData.mobile = dto.mobile.trim();
      if (dto.address !== undefined) staffData.address = dto.address.trim() || null;
      if (dto.qualification !== undefined) staffData.qualification = dto.qualification.trim() || null;
      if (dto.gender !== undefined) staffData.gender = dto.gender;
      if (dto.dateOfBirth !== undefined)
        staffData.dateOfBirth = dto.dateOfBirth ? new Date(dto.dateOfBirth) : null;
      if (dto.email !== undefined) staffData.email = dto.email.trim();

      if (Object.keys(staffData).length > 0) {
        await this.prisma.staff.update({
          where: { id: user.staffId },
          data: staffData,
        });
      }
    }

    return this.findOne(userId);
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
