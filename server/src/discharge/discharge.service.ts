import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DischargeService {
  constructor(private prisma: PrismaService) {}

  async create(ipdAdmissionId: string, dischargeData: any) {
    const ipdAdmission = await this.prisma.iPDAdmission.findUnique({
      where: { id: ipdAdmissionId },
    });

    if (!ipdAdmission) {
      throw new NotFoundException('IPD admission not found');
    }

    if (ipdAdmission.status === 'DISCHARGED') {
      throw new BadRequestException('Patient already discharged');
    }

    const discharge = await this.prisma.discharge.create({
      data: {
        ipdAdmissionId,
        ...dischargeData,
        diagnoses: {
          create: dischargeData.diagnoses?.map((diag: any) => ({
            icdCodeId: diag.icdCodeId,
            isPrimary: diag.isPrimary || false,
            notes: diag.notes,
          })) || [],
        },
      },
      include: {
        diagnoses: {
          include: {
            icdCode: true,
          },
        },
        ipdAdmission: {
          include: {
            patient: true,
          },
        },
      },
    });

    // Update IPD admission status
    await this.prisma.iPDAdmission.update({
      where: { id: ipdAdmissionId },
      data: {
        status: 'DISCHARGED',
        dischargeDate: dischargeData.dischargeDate || new Date(),
      },
    });

    // Release bed
    const bedAllocation = await this.prisma.bedAllocation.findFirst({
      where: {
        ipdAdmissionId,
        releasedAt: null,
      },
    });

    if (bedAllocation) {
      await this.prisma.bedAllocation.update({
        where: { id: bedAllocation.id },
        data: { releasedAt: new Date() },
      });

      await this.prisma.bed.update({
        where: { id: bedAllocation.bedId },
        data: { isOccupied: false },
      });
    }

    return discharge;
  }

  async searchICDCodes(query: string) {
    return this.prisma.iCDCode.findMany({
      where: {
        isActive: true,
        OR: [
          { code: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 20,
    });
  }
}
