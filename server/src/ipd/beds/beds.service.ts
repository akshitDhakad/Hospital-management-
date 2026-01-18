import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class BedsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: any) {
    const where: any = {};

    if (filters?.ward) where.ward = filters.ward;
    if (filters?.isOccupied !== undefined) where.isOccupied = filters.isOccupied === 'true';
    if (filters?.bedType) where.bedType = filters.bedType;

    return this.prisma.bed.findMany({
      where,
      include: {
        allocations: {
          where: {
            releasedAt: null,
          },
          include: {
            ipdAdmission: {
              include: {
                patient: true,
              },
            },
          },
        },
      },
      orderBy: [{ ward: 'asc' }, { bedNumber: 'asc' }],
    });
  }

  async findOne(id: string) {
    return this.prisma.bed.findUnique({
      where: { id },
      include: {
        allocations: {
          include: {
            ipdAdmission: {
              include: {
                patient: true,
              },
            },
          },
        },
      },
    });
  }

  async getAvailableBeds(ward?: string) {
    const where: any = {
      isOccupied: false,
      isActive: true,
    };
    if (ward) where.ward = ward;

    return this.prisma.bed.findMany({
      where,
      orderBy: [{ ward: 'asc' }, { bedNumber: 'asc' }],
    });
  }
}
