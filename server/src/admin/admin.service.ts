import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // User Management
  async getAllUsers(page: number = 1, limit: number = 20, roleCode?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (roleCode) {
      where.role = { code: roleCode };
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          role: true,
          staff: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    // Remove passwords
    const usersWithoutPasswords = data.map(({ password, ...user }) => user);

    return {
      data: usersWithoutPasswords,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async toggleUserStatus(userId: string, isActive: boolean) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      include: {
        role: true,
        staff: true,
      },
    });
  }

  // Branch Management
  async getAllBranches() {
    return this.prisma.branch.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async createBranch(data: {
    name: string;
    code: string;
    address?: string;
    phone?: string;
    email?: string;
  }) {
    return this.prisma.branch.create({
      data,
    });
  }

  async updateBranch(id: string, data: {
    name?: string;
    code?: string;
    address?: string;
    phone?: string;
    email?: string;
    isActive?: boolean;
  }) {
    const branch = await this.prisma.branch.findUnique({
      where: { id },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    return this.prisma.branch.update({
      where: { id },
      data,
    });
  }

  async deleteBranch(id: string) {
    const branch = await this.prisma.branch.findUnique({
      where: { id },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    await this.prisma.branch.delete({
      where: { id },
    });

    return { message: 'Branch deleted successfully' };
  }

  // System Settings
  async getSystemSettings() {
    let settings = await this.prisma.systemSettings.findFirst();

    if (!settings) {
      // Create default settings if none exist
      settings = await this.prisma.systemSettings.create({
        data: {
          hospitalName: 'Hospital Management System',
        },
      });
    }

    return settings;
  }

  async updateSystemSettings(data: { hospitalName?: string; logo?: string }) {
    let settings = await this.prisma.systemSettings.findFirst();

    if (!settings) {
      settings = await this.prisma.systemSettings.create({
        data: {
          hospitalName: data.hospitalName || 'Hospital Management System',
          logo: data.logo,
        },
      });
    } else {
      settings = await this.prisma.systemSettings.update({
        where: { id: settings.id },
        data,
      });
    }

    return settings;
  }
}
