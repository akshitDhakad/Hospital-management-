import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class BillingService {
  constructor(private prisma: PrismaService) {}

  async generateBillNumber(prefix: string): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.oPDBill.count({
      where: {
        billNumber: {
          startsWith: `${prefix}${year}`,
        },
      },
    });
    const sequence = String(count + 1).padStart(6, '0');
    return `${prefix}${year}${sequence}`;
  }

  async createOPDBill(opdRecordId: string, items: any[], discount = 0, taxRate = 0) {
    const opdRecord = await this.prisma.oPDRecord.findUnique({
      where: { id: opdRecordId },
    });

    if (!opdRecord) {
      throw new NotFoundException('OPD record not found');
    }

    const totalAmount = items.reduce((sum, item) => {
      return sum + Number(item.unitPrice) * Number(item.quantity);
    }, 0);

    const discountAmount = (totalAmount * discount) / 100;
    const taxableAmount = totalAmount - discountAmount;
    const taxAmount = (taxableAmount * taxRate) / 100;
    const finalAmount = taxableAmount + taxAmount;

    const billNumber = await this.generateBillNumber('OPD');

    const bill = await this.prisma.oPDBill.create({
      data: {
        opdRecordId,
        billNumber,
        totalAmount: totalAmount,
        discount: discountAmount,
        taxAmount: taxAmount,
        finalAmount: finalAmount,
        items: {
          create: items.map((item) => ({
            itemType: item.itemType,
            itemName: item.itemName,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.unitPrice) * Number(item.quantity),
            description: item.description,
          })),
        },
      },
      include: {
        items: true,
        opdRecord: {
          include: {
            patient: true,
          },
        },
      },
    });

    return bill;
  }

  async createIPDBill(ipdAdmissionId: string, items: any[], discount = 0, taxRate = 0) {
    const ipdAdmission = await this.prisma.iPDAdmission.findUnique({
      where: { id: ipdAdmissionId },
    });

    if (!ipdAdmission) {
      throw new NotFoundException('IPD admission not found');
    }

    const totalAmount = items.reduce((sum, item) => {
      return sum + Number(item.unitPrice) * Number(item.quantity);
    }, 0);

    const discountAmount = (totalAmount * discount) / 100;
    const taxableAmount = totalAmount - discountAmount;
    const taxAmount = (taxableAmount * taxRate) / 100;
    const finalAmount = taxableAmount + taxAmount;

    const billNumber = await this.generateBillNumber('IPD');

    const bill = await this.prisma.iPDBill.create({
      data: {
        ipdAdmissionId,
        billNumber,
        totalAmount: totalAmount,
        discount: discountAmount,
        taxAmount: taxAmount,
        finalAmount: finalAmount,
        items: {
          create: items.map((item) => ({
            itemType: item.itemType,
            itemName: item.itemName,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.unitPrice) * Number(item.quantity),
            description: item.description,
          })),
        },
      },
      include: {
        items: true,
        ipdAdmission: {
          include: {
            patient: true,
          },
        },
      },
    });

    return bill;
  }

  async processPayment(billId: string, type: 'OPD' | 'IPD', paymentData: any) {
    const bill = type === 'OPD'
      ? await this.prisma.oPDBill.findUnique({ where: { id: billId } })
      : await this.prisma.iPDBill.findUnique({ where: { id: billId } });

    if (!bill) {
      throw new NotFoundException('Bill not found');
    }

    const paymentNumber = `PAY${new Date().getFullYear()}${String(Date.now()).slice(-8)}`;

    const paymentDataInput: Prisma.PaymentUncheckedCreateInput = {
      billId,
      paymentNumber,
      amount: Number(paymentData.amount),
      paymentMethod: paymentData.paymentMethod,
      referenceNumber: paymentData.referenceNumber || null,
      notes: paymentData.notes || null,
      ...(type === 'OPD' ? { opdBillId: billId } : { ipdBillId: billId }),
    };

    const payment = await this.prisma.payment.create({
      data: paymentDataInput,
    });

    const newPaidAmount = Number(bill.paidAmount) + Number(paymentData.amount);
    const finalAmount = Number(bill.finalAmount);

    let status = 'PARTIAL';
    if (newPaidAmount >= finalAmount) {
      status = 'PAID';
    }

    if (type === 'OPD') {
      await this.prisma.oPDBill.update({
        where: { id: billId },
        data: {
          paidAmount: Number(newPaidAmount),
          status,
        },
      });
    } else {
      await this.prisma.iPDBill.update({
        where: { id: billId },
        data: {
          paidAmount: Number(newPaidAmount),
          status,
        },
      });
    }

    return payment;
  }

  async getPatientBills(patientId: string) {
    // Get all OPD bills for patient
    const opdBills = await this.prisma.oPDBill.findMany({
      where: {
        opdRecord: {
          patientId,
        },
      },
      include: {
        items: true,
        opdRecord: {
          include: {
            patient: true,
          },
        },
      },
      orderBy: { billDate: 'desc' },
    });

    // Get all IPD bills for patient
    const ipdBills = await this.prisma.iPDBill.findMany({
      where: {
        ipdAdmission: {
          patientId,
        },
      },
      include: {
        items: true,
        ipdAdmission: {
          include: {
            patient: true,
          },
        },
      },
      orderBy: { billDate: 'desc' },
    });

    // Combine and format
    const allBills = [
      ...opdBills.map((bill) => ({
        id: bill.id,
        billNumber: bill.billNumber,
        billDate: bill.billDate,
        type: 'OPD' as const,
        finalAmount: bill.finalAmount,
        paidAmount: bill.paidAmount,
        status: bill.status,
        patient: bill.opdRecord.patient,
      })),
      ...ipdBills.map((bill) => ({
        id: bill.id,
        billNumber: bill.billNumber,
        billDate: bill.billDate,
        type: 'IPD' as const,
        finalAmount: bill.finalAmount,
        paidAmount: bill.paidAmount,
        status: bill.status,
        patient: bill.ipdAdmission.patient,
      })),
    ].sort((a, b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime());

    return allBills;
  }

  async getBillById(billId: string, type: 'OPD' | 'IPD') {
    if (type === 'OPD') {
      const bill = await this.prisma.oPDBill.findUnique({
        where: { id: billId },
        include: {
          items: true,
          opdRecord: {
            include: {
              patient: true,
              doctor: true,
            },
          },
        },
      });
      if (!bill) {
        throw new NotFoundException('OPD Bill not found');
      }
      return { ...bill, type: 'OPD' };
    } else {
      const bill = await this.prisma.iPDBill.findUnique({
        where: { id: billId },
        include: {
          items: true,
          ipdAdmission: {
            include: {
              patient: true,
            },
          },
        },
      });
      if (!bill) {
        throw new NotFoundException('IPD Bill not found');
      }
      return { ...bill, type: 'IPD' };
    }
  }
}
