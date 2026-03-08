import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LaboratoryService {
  constructor(private prisma: PrismaService) {}

  async findAllTests() {
    return this.prisma.labTest.findMany({
      where: { isActive: true },
      orderBy: { testName: 'asc' },
    });
  }

  async findAllRequests() {
    return this.prisma.labTestRequest.findMany({
      orderBy: { requestDate: 'desc' },
      include: {
        patient: { select: { id: true, firstName: true, lastName: true, uhid: true } },
        test: { select: { id: true, testName: true, price: true } },
      },
    });
  }

  async createTestRequest(patientId: string, testId: string, requestedBy: string) {
    return this.prisma.labTestRequest.create({
      data: {
        patientId,
        testId,
        requestedBy,
      },
      include: {
        patient: true,
        test: true,
      },
    });
  }

  async updateSampleCollection(requestId: string) {
    return this.prisma.labTestRequest.update({
      where: { id: requestId },
      data: {
        sampleCollectedAt: new Date(),
        status: 'SAMPLE_COLLECTED',
      },
    });
  }

  async enterResult(requestId: string, resultData: any, reportedBy: string) {
    const request = await this.prisma.labTestRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Test request not found');
    }

    await this.prisma.labResult.create({
      data: {
        requestId,
        result: resultData.result,
        normalRange: resultData.normalRange,
        remarks: resultData.remarks,
        reportedBy,
      },
    });

    return this.prisma.labTestRequest.update({
      where: { id: requestId },
      data: {
        status: 'COMPLETED',
      },
      include: {
        result: true,
        test: true,
        patient: true,
      },
    });
  }

  async getPatientTests(patientId: string) {
    return this.prisma.labTestRequest.findMany({
      where: { patientId },
      include: {
        test: true,
        result: true,
      },
      orderBy: { requestDate: 'desc' },
    });
  }
}
