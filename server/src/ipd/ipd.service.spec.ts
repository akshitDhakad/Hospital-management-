import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { IPDService } from './ipd.service';
import { PrismaService } from '../prisma/prisma.service';

describe('IPDService', () => {
  let service: IPDService;
  let prismaService: PrismaService;

  const mockIPDAdmission = {
    id: 'ipd-1',
    patientId: 'patient-1',
    admissionNumber: 'IPD2024000001',
    admissionDate: new Date(),
    status: 'ADMITTED',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IPDService,
        {
          provide: PrismaService,
          useValue: {
            iPDAdmission: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              count: jest.fn(),
              update: jest.fn(),
            },
            bed: {
              findUnique: jest.fn(),
              update: jest.fn(),
            },
            bedAllocation: {
              create: jest.fn(),
            },
            dailyProgress: {
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<IPDService>(IPDService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('generateAdmissionNumber', () => {
    it('should generate unique admission number', async () => {
      (prismaService.iPDAdmission.count as jest.Mock).mockResolvedValue(0);

      const admissionNumber = await service.generateAdmissionNumber();

      expect(admissionNumber).toContain('IPD');
      expect(admissionNumber.length).toBeGreaterThan(10);
    });
  });

  describe('create', () => {
    it('should create IPD admission', async () => {
      (prismaService.iPDAdmission.count as jest.Mock).mockResolvedValue(0);
      (prismaService.iPDAdmission.create as jest.Mock).mockResolvedValue(mockIPDAdmission);

      const result = await service.create('patient-1', {
        admissionType: 'ROUTINE',
        chiefComplaint: 'Fever',
      });

      expect(result).toBeDefined();
      expect(result.admissionNumber).toBeDefined();
    });
  });

  describe('allocateBed', () => {
    it('should allocate bed to IPD admission', async () => {
      const mockBed = {
        id: 'bed-1',
        bedNumber: 'GEN-001',
        isOccupied: false,
      };

      (prismaService.bed.findUnique as jest.Mock).mockResolvedValue(mockBed);
      (prismaService.bed.update as jest.Mock).mockResolvedValue({
        ...mockBed,
        isOccupied: true,
      });
      (prismaService.bedAllocation.create as jest.Mock).mockResolvedValue({
        id: 'allocation-1',
        ipdAdmissionId: 'ipd-1',
        bedId: 'bed-1',
      });

      const result = await service.allocateBed('ipd-1', 'bed-1');

      expect(result).toBeDefined();
      expect(prismaService.bed.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { isOccupied: true },
        }),
      );
    });

    it('should throw BadRequestException when bed is occupied', async () => {
      (prismaService.bed.findUnique as jest.Mock).mockResolvedValue({
        id: 'bed-1',
        isOccupied: true,
      });

      await expect(service.allocateBed('ipd-1', 'bed-1')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('addProgressNote', () => {
    it('should add daily progress note', async () => {
      (prismaService.dailyProgress.create as jest.Mock).mockResolvedValue({
        id: 'progress-1',
        ipdAdmissionId: 'ipd-1',
        doctorId: 'doctor-1',
        notes: 'Patient improving',
      });

      const result = await service.addProgressNote('ipd-1', 'doctor-1', {
        notes: 'Patient improving',
      });

      expect(result).toBeDefined();
      expect(prismaService.dailyProgress.create).toHaveBeenCalled();
    });
  });
});
