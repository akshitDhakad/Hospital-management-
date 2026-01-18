import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  async generateUHID(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.patient.count({
      where: {
        uhid: {
          startsWith: `UHID${year}`,
        },
      },
    });
    const sequence = String(count + 1).padStart(6, '0');
    return `UHID${year}${sequence}`;
  }

  async create(createPatientDto: CreatePatientDto) {
    const uhid = await this.generateUHID();

    return this.prisma.patient.create({
      data: {
        ...createPatientDto,
        uhid,
        dateOfBirth: new Date(createPatientDto.dateOfBirth),
      },
    });
  }

  async findAll(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where = search
      ? {
          OR: [
            { uhid: { contains: search, mode: 'insensitive' as const } },
            { firstName: { contains: search, mode: 'insensitive' as const } },
            { lastName: { contains: search, mode: 'insensitive' as const } },
            { mobile: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      this.prisma.patient.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          opdRecords: {
            take: 5,
            orderBy: { consultationDate: 'desc' },
          },
          ipdAdmissions: {
            take: 5,
            orderBy: { admissionDate: 'desc' },
          },
        },
      }),
      this.prisma.patient.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        documents: true,
        insurance: true,
        opdRecords: {
          include: {
            doctor: true,
            prescriptions: true,
          },
          orderBy: { consultationDate: 'desc' },
        },
        ipdAdmissions: {
          include: {
            bedAllocations: {
              include: {
                bed: true,
              },
            },
            discharge: {
              include: {
                diagnoses: {
                  include: {
                    icdCode: true,
                  },
                },
              },
            },
          },
          orderBy: { admissionDate: 'desc' },
        },
        labTestRequests: {
          include: {
            test: true,
            result: true,
          },
        },
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return patient;
  }

  async findByUHID(uhid: string) {
    return this.prisma.patient.findUnique({
      where: { uhid },
      include: {
        documents: true,
        insurance: true,
      },
    });
  }

  async update(id: string, updateData: Partial<CreatePatientDto>) {
    const patient = await this.findOne(id);

    return this.prisma.patient.update({
      where: { id },
      data: {
        ...updateData,
        ...(updateData.dateOfBirth && {
          dateOfBirth: new Date(updateData.dateOfBirth),
        }),
      },
    });
  }
}
