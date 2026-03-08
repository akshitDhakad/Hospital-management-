import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EmergencyService {
  constructor(private readonly prisma: PrismaService) {}

  async create(patientId: string, data: Record<string, unknown>) {
    const priority = (data.priority as string) || 'MEDIUM';
    const status = (data.status as string) || 'PENDING';
    const doctorId = data.doctorId as string | undefined;
    const chiefComplaint = data.chiefComplaint as string | undefined;
    const notes = data.notes as string | undefined;

    return this.prisma.emergencyRequest.create({
      data: {
        patientId,
        doctorId: doctorId && String(doctorId).trim() !== '' ? doctorId : null,
        chiefComplaint: chiefComplaint?.trim() || null,
        priority: this.normalizePriority(priority),
        status: this.normalizeStatus(status),
        notes: notes?.trim() || null,
      },
      include: {
        patient: { select: { id: true, uhid: true, firstName: true, lastName: true, mobile: true } },
        doctor: { select: { id: true, firstName: true, lastName: true, designation: true } },
      },
    });
  }

  async findAll(page = 1, limit = 10, filters?: { status?: string; priority?: string; patientId?: string }) {
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.priority) where.priority = filters.priority;
    if (filters?.patientId) where.patientId = filters.patientId;

    const [data, total] = await Promise.all([
      this.prisma.emergencyRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          patient: { select: { id: true, uhid: true, firstName: true, lastName: true, mobile: true } },
          doctor: { select: { id: true, firstName: true, lastName: true, designation: true } },
        },
      }),
      this.prisma.emergencyRequest.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const record = await this.prisma.emergencyRequest.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: { include: { department: true } },
      },
    });
    if (!record) {
      throw new NotFoundException('Emergency request not found');
    }
    return record;
  }

  async update(id: string, data: Record<string, unknown>) {
    await this.findOne(id);
    const doctorId = data.doctorId as string | undefined;
    const chiefComplaint = data.chiefComplaint as string | undefined;
    const notes = data.notes as string | undefined;
    const priority = data.priority as string | undefined;
    const status = data.status as string | undefined;

    return this.prisma.emergencyRequest.update({
      where: { id },
      data: {
        ...(doctorId !== undefined && { doctorId: doctorId && String(doctorId).trim() !== '' ? doctorId : null }),
        ...(chiefComplaint !== undefined && { chiefComplaint: chiefComplaint?.trim() || null }),
        ...(notes !== undefined && { notes: notes?.trim() || null }),
        ...(priority !== undefined && { priority: this.normalizePriority(priority) }),
        ...(status !== undefined && { status: this.normalizeStatus(status) }),
      },
      include: {
        patient: { select: { id: true, uhid: true, firstName: true, lastName: true, mobile: true } },
        doctor: { select: { id: true, firstName: true, lastName: true, designation: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.emergencyRequest.delete({
      where: { id },
    });
  }

  private normalizePriority(value: string): string {
    const v = (value || '').toUpperCase();
    return ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(v) ? v : 'MEDIUM';
  }

  private normalizeStatus(value: string): string {
    const v = (value || '').toUpperCase();
    return ['PENDING', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED'].includes(v) ? v : 'PENDING';
  }
}
