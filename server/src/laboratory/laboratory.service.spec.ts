import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { LaboratoryService } from './laboratory.service';
import { PrismaService } from '../prisma/prisma.service';

describe('LaboratoryService', () => {
  let service: LaboratoryService;
  let prismaService: PrismaService;

  const mockLabTest = {
    id: 'test-1',
    testCode: 'CBC',
    testName: 'Complete Blood Count',
    category: 'BLOOD',
    price: 500,
  };

  const mockTestRequest = {
    id: 'request-1',
    patientId: 'patient-1',
    testId: 'test-1',
    status: 'PENDING',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LaboratoryService,
        {
          provide: PrismaService,
          useValue: {
            labTest: {
              findMany: jest.fn(),
            },
            labTestRequest: {
              create: jest.fn(),
              findUnique: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
            },
            labResult: {
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<LaboratoryService>(LaboratoryService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAllTests', () => {
    it('should return all active lab tests', async () => {
      (prismaService.labTest.findMany as jest.Mock).mockResolvedValue([mockLabTest]);

      const result = await service.findAllTests();

      expect(result).toBeInstanceOf(Array);
      expect(prismaService.labTest.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { isActive: true },
        }),
      );
    });
  });

  describe('createTestRequest', () => {
    it('should create test request', async () => {
      (prismaService.labTestRequest.create as jest.Mock).mockResolvedValue(mockTestRequest);

      const result = await service.createTestRequest('patient-1', 'test-1', 'doctor-1');

      expect(result).toBeDefined();
      expect(prismaService.labTestRequest.create).toHaveBeenCalled();
    });
  });

  describe('updateSampleCollection', () => {
    it('should update sample collection status', async () => {
      (prismaService.labTestRequest.update as jest.Mock).mockResolvedValue({
        ...mockTestRequest,
        status: 'SAMPLE_COLLECTED',
        sampleCollectedAt: new Date(),
      });

      const result = await service.updateSampleCollection('request-1');

      expect(result.status).toBe('SAMPLE_COLLECTED');
      expect(prismaService.labTestRequest.update).toHaveBeenCalled();
    });
  });

  describe('enterResult', () => {
    it('should enter test result and update status', async () => {
      (prismaService.labTestRequest.findUnique as jest.Mock).mockResolvedValue(mockTestRequest);
      (prismaService.labResult.create as jest.Mock).mockResolvedValue({
        id: 'result-1',
        requestId: 'request-1',
      });
      (prismaService.labTestRequest.update as jest.Mock).mockResolvedValue({
        ...mockTestRequest,
        status: 'COMPLETED',
      });

      const result = await service.enterResult(
        'request-1',
        {
          result: { value: '120' },
          normalRange: '100-150',
          remarks: 'Normal',
        },
        'tech-1',
      );

      expect(result.status).toBe('COMPLETED');
      expect(prismaService.labResult.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException when request not found', async () => {
      (prismaService.labTestRequest.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.enterResult('invalid-id', {}, 'tech-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
