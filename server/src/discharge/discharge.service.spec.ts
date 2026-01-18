import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { DischargeService } from './discharge.service';
import { PrismaService } from '../prisma/prisma.service';

describe('DischargeService', () => {
  let service: DischargeService;
  let prismaService: PrismaService;

  const mockIPDAdmission = {
    id: 'ipd-1',
    patientId: 'patient-1',
    status: 'ADMITTED',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DischargeService,
        {
          provide: PrismaService,
          useValue: {
            iPDAdmission: {
              findUnique: jest.fn(),
              update: jest.fn(),
            },
            discharge: {
              create: jest.fn(),
            },
            bedAllocation: {
              findFirst: jest.fn(),
            },
            bed: {
              update: jest.fn(),
            },
            iCDCode: {
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<DischargeService>(DischargeService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create discharge record', async () => {
      (prismaService.iPDAdmission.findUnique as jest.Mock).mockResolvedValue(mockIPDAdmission);
      (prismaService.discharge.create as jest.Mock).mockResolvedValue({
        id: 'discharge-1',
        ipdAdmissionId: 'ipd-1',
      });
      (prismaService.iPDAdmission.update as jest.Mock).mockResolvedValue({
        ...mockIPDAdmission,
        status: 'DISCHARGED',
      });
      (prismaService.bedAllocation.findFirst as jest.Mock).mockResolvedValue(null);

      const result = await service.create('ipd-1', {
        dischargeType: 'NORMAL',
        conditionAtDischarge: 'STABLE',
        summary: 'Patient recovered',
      });

      expect(result).toBeDefined();
      expect(prismaService.discharge.create).toHaveBeenCalled();
      expect(prismaService.iPDAdmission.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: 'DISCHARGED',
          }),
        }),
      );
    });

    it('should throw NotFoundException when IPD admission not found', async () => {
      (prismaService.iPDAdmission.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.create('invalid-id', {
          dischargeType: 'NORMAL',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when already discharged', async () => {
      (prismaService.iPDAdmission.findUnique as jest.Mock).mockResolvedValue({
        ...mockIPDAdmission,
        status: 'DISCHARGED',
      });

      await expect(
        service.create('ipd-1', {
          dischargeType: 'NORMAL',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('searchICDCodes', () => {
    it('should search ICD codes by query', async () => {
      const mockICDCodes = [
        { id: 'icd-1', code: 'I10', description: 'Hypertension' },
      ];

      (prismaService.iCDCode.findMany as jest.Mock).mockResolvedValue(mockICDCodes);

      const result = await service.searchICDCodes('hypertension');

      expect(result).toBeInstanceOf(Array);
      expect(prismaService.iCDCode.findMany).toHaveBeenCalled();
    });
  });
});
