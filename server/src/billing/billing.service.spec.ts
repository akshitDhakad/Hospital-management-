import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { BillingService } from './billing.service';
import { PrismaService } from '../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/library';

describe('BillingService', () => {
  let service: BillingService;
  let prismaService: PrismaService;

  const mockOPDRecord = {
    id: 'opd-1',
    patientId: 'patient-1',
  };

  const mockOPDBill = {
    id: 'bill-1',
    opdRecordId: 'opd-1',
    billNumber: 'OPD2024000001',
    totalAmount: new Decimal(1000),
    finalAmount: new Decimal(1000),
    paidAmount: new Decimal(0),
    status: 'PENDING',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        {
          provide: PrismaService,
          useValue: {
            oPDRecord: {
              findUnique: jest.fn(),
            },
            oPDBill: {
              create: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              count: jest.fn(),
            },
            iPDAdmission: {
              findUnique: jest.fn(),
            },
            iPDBill: {
              create: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
            },
            payment: {
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createOPDBill', () => {
    it('should create OPD bill with items', async () => {
      const items = [
        {
          itemType: 'CONSULTATION',
          itemName: 'Consultation Fee',
          quantity: 1,
          unitPrice: 500,
        },
        {
          itemType: 'LAB_TEST',
          itemName: 'Blood Test',
          quantity: 1,
          unitPrice: 500,
        },
      ];

      (prismaService.oPDRecord.findUnique as jest.Mock).mockResolvedValue(mockOPDRecord);
      (prismaService.oPDBill.count as jest.Mock).mockResolvedValue(0);
      (prismaService.oPDBill.create as jest.Mock).mockResolvedValue(mockOPDBill);

      const result = await service.createOPDBill('opd-1', items, 0, 0);

      expect(result).toBeDefined();
      expect(prismaService.oPDBill.create).toHaveBeenCalled();
    });

    it('should calculate discount and tax correctly', async () => {
      const items = [
        {
          itemType: 'CONSULTATION',
          itemName: 'Consultation Fee',
          quantity: 1,
          unitPrice: 1000,
        },
      ];

      (prismaService.oPDRecord.findUnique as jest.Mock).mockResolvedValue(mockOPDRecord);
      (prismaService.oPDBill.count as jest.Mock).mockResolvedValue(0);
      (prismaService.oPDBill.create as jest.Mock).mockResolvedValue(mockOPDBill);

      await service.createOPDBill('opd-1', items, 10, 18); // 10% discount, 18% GST

      expect(prismaService.oPDBill.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            discount: expect.any(Number),
            taxAmount: expect.any(Number),
          }),
        }),
      );
    });

    it('should throw NotFoundException when OPD record not found', async () => {
      (prismaService.oPDRecord.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.createOPDBill('invalid-id', [], 0, 0)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('processPayment', () => {
    it('should process payment and update bill status', async () => {
      (prismaService.oPDBill.findUnique as jest.Mock).mockResolvedValue(mockOPDBill);
      (prismaService.payment.create as jest.Mock).mockResolvedValue({
        id: 'payment-1',
        amount: new Decimal(1000),
      });
      (prismaService.oPDBill.update as jest.Mock).mockResolvedValue({
        ...mockOPDBill,
        paidAmount: new Decimal(1000),
        status: 'PAID',
      });

      const result = await service.processPayment('bill-1', 'OPD', {
        amount: 1000,
        paymentMethod: 'CASH',
      });

      expect(result).toBeDefined();
      expect(prismaService.oPDBill.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: 'PAID',
          }),
        }),
      );
    });

    it('should set status to PARTIAL when payment is less than bill amount', async () => {
      (prismaService.oPDBill.findUnique as jest.Mock).mockResolvedValue(mockOPDBill);
      (prismaService.payment.create as jest.Mock).mockResolvedValue({
        id: 'payment-1',
        amount: new Decimal(500),
      });
      (prismaService.oPDBill.update as jest.Mock).mockResolvedValue({
        ...mockOPDBill,
        paidAmount: new Decimal(500),
        status: 'PARTIAL',
      });

      await service.processPayment('bill-1', 'OPD', {
        amount: 500,
        paymentMethod: 'CASH',
      });

      expect(prismaService.oPDBill.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: 'PARTIAL',
          }),
        }),
      );
    });
  });
});
