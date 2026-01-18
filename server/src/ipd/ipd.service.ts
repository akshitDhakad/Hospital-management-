import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class IPDService {
  constructor(private prisma: PrismaService) {}

  async generateAdmissionNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.iPDAdmission.count({
      where: {
        admissionNumber: {
          startsWith: `IPD${year}`,
        },
      },
    });
    const sequence = String(count + 1).padStart(6, '0');
    return `IPD${year}${sequence}`;
  }

  async create(patientId: string, data: any) {
    const admissionNumber = await this.generateAdmissionNumber();

    return this.prisma.iPDAdmission.create({
      data: {
        patientId,
        admissionNumber,
        ...data,
      },
      include: {
        patient: true,
        bedAllocations: {
          include: {
            bed: true,
          },
        },
      },
    });
  }

  async findAll(page = 1, limit = 10, filters?: any) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.patientId) where.patientId = filters.patientId;
    if (filters?.status) where.status = filters.status;
    if (filters?.admissionDate) {
      const date = new Date(filters.admissionDate);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      where.admissionDate = { gte: date, lt: nextDate };
    }

    const [data, total] = await Promise.all([
      this.prisma.iPDAdmission.findMany({
        where,
        skip,
        take: limit,
        orderBy: { admissionDate: 'desc' },
        include: {
          patient: true,
          bedAllocations: {
            include: {
              bed: true,
            },
          },
        },
      }),
      this.prisma.iPDAdmission.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const ipd = await this.prisma.iPDAdmission.findUnique({
      where: { id },
      include: {
        patient: true,
        bedAllocations: {
          include: {
            bed: true,
          },
        },
        progressNotes: {
          include: {
            doctor: true,
          },
          orderBy: { date: 'desc' },
        },
        nursingLogs: {
          include: {
            nurse: true,
          },
          orderBy: { date: 'desc' },
        },
        treatmentCharts: true,
      },
    });

    if (!ipd) {
      throw new NotFoundException('IPD admission not found');
    }

    return ipd;
  }

  async allocateBed(ipdAdmissionId: string, bedId: string) {
    const bed = await this.prisma.bed.findUnique({ where: { id: bedId } });
    if (!bed || bed.isOccupied) {
      throw new BadRequestException('Bed not available');
    }

    await this.prisma.bed.update({
      where: { id: bedId },
      data: { isOccupied: true },
    });

    return this.prisma.bedAllocation.create({
      data: {
        ipdAdmissionId,
        bedId,
      },
      include: {
        bed: true,
      },
    });
  }

  async addProgressNote(ipdAdmissionId: string, doctorId: string, data: any) {
    return this.prisma.dailyProgress.create({
      data: {
        ipdAdmissionId,
        doctorId,
        ...data,
      },
      include: {
        doctor: true,
      },
    });
  }
}
