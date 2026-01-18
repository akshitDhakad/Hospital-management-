import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getDailyCollection(date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const [opdPayments, ipdPayments] = await Promise.all([
      this.prisma.payment.findMany({
        where: {
          opdBillId: { not: null },
          paymentDate: { gte: startOfDay, lte: endOfDay },
        },
        include: {
          opdBill: {
            include: {
              opdRecord: {
                include: {
                  patient: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.payment.findMany({
        where: {
          ipdBillId: { not: null },
          paymentDate: { gte: startOfDay, lte: endOfDay },
        },
        include: {
          ipdBill: {
            include: {
              ipdAdmission: {
                include: {
                  patient: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const totalOPD = opdPayments.reduce((sum, p) => sum + Number(p.amount), 0);
    const totalIPD = ipdPayments.reduce((sum, p) => sum + Number(p.amount), 0);

    return {
      date,
      opd: {
        count: opdPayments.length,
        total: totalOPD,
        payments: opdPayments,
      },
      ipd: {
        count: ipdPayments.length,
        total: totalIPD,
        payments: ipdPayments,
      },
      grandTotal: totalOPD + totalIPD,
    };
  }

  async getStatistics(startDate: Date, endDate: Date) {
    const [opdCount, ipdCount, patientCount, totalRevenue] = await Promise.all([
      this.prisma.oPDRecord.count({
        where: {
          consultationDate: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.iPDAdmission.count({
        where: {
          admissionDate: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.patient.count({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.payment.aggregate({
        where: {
          paymentDate: { gte: startDate, lte: endDate },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    return {
      period: { startDate, endDate },
      opdCount,
      ipdCount,
      patientCount,
      totalRevenue: Number(totalRevenue._sum.amount || 0),
    };
  }
}
