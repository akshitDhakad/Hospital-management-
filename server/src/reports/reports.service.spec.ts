import { Test, TestingModule } from '@nestjs/testing';
import { ReportsService } from './reports.service';
import { PrismaService } from '../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/library';

describe('ReportsService', () => {
  let service: ReportsService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: PrismaService,
          useValue: {
            payment: {
              findMany: jest.fn(),
              aggregate: jest.fn(),
            },
            oPDRecord: {
              count: jest.fn(),
            },
            iPDAdmission: {
              count: jest.fn(),
            },
            patient: {
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getDailyCollection', () => {
    it('should return daily collection report', async () => {
      const mockPayments = [
        {
          id: 'payment-1',
          amount: new Decimal(1000),
          opdBill: { opdRecord: { patient: {} } },
        },
      ];

      (prismaService.payment.findMany as jest.Mock)
        .mockResolvedValueOnce(mockPayments) // OPD payments
        .mockResolvedValueOnce([]); // IPD payments

      const result = await service.getDailyCollection(new Date());

      expect(result).toHaveProperty('date');
      expect(result).toHaveProperty('opd');
      expect(result).toHaveProperty('ipd');
      expect(result).toHaveProperty('grandTotal');
    });
  });

  describe('getStatistics', () => {
    it('should return statistics for date range', async () => {
      (prismaService.oPDRecord.count as jest.Mock).mockResolvedValue(10);
      (prismaService.iPDAdmission.count as jest.Mock).mockResolvedValue(5);
      (prismaService.patient.count as jest.Mock).mockResolvedValue(20);
      (prismaService.payment.aggregate as jest.Mock).mockResolvedValue({
        _sum: { amount: new Decimal(50000) },
      });

      const result = await service.getStatistics(new Date(), new Date());

      expect(result).toHaveProperty('opdCount', 10);
      expect(result).toHaveProperty('ipdCount', 5);
      expect(result).toHaveProperty('patientCount', 20);
      expect(result).toHaveProperty('totalRevenue', 50000);
    });
  });
});
