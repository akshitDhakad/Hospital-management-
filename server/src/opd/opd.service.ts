import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OPDService {
  constructor(private prisma: PrismaService) {}

  async generateTokenNumber(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const count = await this.prisma.oPDRecord.count({
      where: {
        consultationDate: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    return count + 1;
  }

  async create(patientId: string, doctorId: string, data: any) {
    const tokenNumber = await this.generateTokenNumber();

    const nextVisitDate =
      data?.nextVisitDate != null && String(data.nextVisitDate).trim() !== ''
        ? new Date(data.nextVisitDate)
        : undefined;

    const { nextVisitDate: _omit, ...rest } = data || {};
    return this.prisma.oPDRecord.create({
      data: {
        patientId,
        doctorId,
        tokenNumber,
        ...rest,
        ...(nextVisitDate !== undefined && !Number.isNaN(nextVisitDate.getTime())
          ? { nextVisitDate }
          : {}),
      },
      include: {
        patient: true,
        doctor: true,
      },
    });
  }

  async findAll(page = 1, limit = 10, filters?: any) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.patientId) where.patientId = filters.patientId;
    if (filters?.doctorId) where.doctorId = filters.doctorId;
    if (filters?.status) where.status = filters.status;
    if (filters?.date) {
      const date = new Date(filters.date);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      where.consultationDate = { gte: date, lt: nextDate };
    }

    const [data, total] = await Promise.all([
      this.prisma.oPDRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { consultationDate: 'desc' },
        include: {
          patient: true,
          doctor: true,
          prescriptions: true,
        },
      }),
      this.prisma.oPDRecord.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const opd = await this.prisma.oPDRecord.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: true,
        prescriptions: true,
        bill: {
          include: {
            items: true,
            payments: true,
          },
        },
      },
    });

    if (!opd) {
      throw new NotFoundException('OPD record not found');
    }

    return opd;
  }

  async addPrescription(opdRecordId: string, prescriptionData: any) {
    return this.prisma.prescription.create({
      data: {
        opdRecordId,
        ...prescriptionData,
      },
    });
  }
}
