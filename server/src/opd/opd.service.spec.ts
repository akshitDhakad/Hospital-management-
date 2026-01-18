import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { OPDService } from './opd.service';
import { PrismaService } from '../prisma/prisma.service';

describe('OPDService', () => {
  let service: OPDService;
  let prismaService: PrismaService;

  const mockOPDRecord = {
    id: 'opd-1',
    patientId: 'patient-1',
    doctorId: 'doctor-1',
    tokenNumber: 1,
    consultationDate: new Date(),
    status: 'ACTIVE',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OPDService,
        {
          provide: PrismaService,
          useValue: {
            oPDRecord: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              count: jest.fn(),
            },
            prescription: {
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<OPDService>(OPDService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('generateTokenNumber', () => {
    it('should generate token number for today', async () => {
      (prismaService.oPDRecord.count as jest.Mock).mockResolvedValue(0);

      const tokenNumber = await service.generateTokenNumber();

      expect(tokenNumber).toBe(1);
    });
  });

  describe('create', () => {
    it('should create OPD record with token number', async () => {
      (prismaService.oPDRecord.count as jest.Mock).mockResolvedValue(0);
      (prismaService.oPDRecord.create as jest.Mock).mockResolvedValue(mockOPDRecord);

      const result = await service.create('patient-1', 'doctor-1', {
        chiefComplaint: 'Fever',
      });

      expect(result).toBeDefined();
      expect(result.tokenNumber).toBeDefined();
      expect(prismaService.oPDRecord.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated OPD records', async () => {
      (prismaService.oPDRecord.findMany as jest.Mock).mockResolvedValue([mockOPDRecord]);
      (prismaService.oPDRecord.count as jest.Mock).mockResolvedValue(1);

      const result = await service.findAll(1, 10);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
    });

    it('should filter by patient ID', async () => {
      (prismaService.oPDRecord.findMany as jest.Mock).mockResolvedValue([mockOPDRecord]);
      (prismaService.oPDRecord.count as jest.Mock).mockResolvedValue(1);

      await service.findAll(1, 10, { patientId: 'patient-1' });

      expect(prismaService.oPDRecord.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            patientId: 'patient-1',
          }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return OPD record with details', async () => {
      (prismaService.oPDRecord.findUnique as jest.Mock).mockResolvedValue(mockOPDRecord);

      const result = await service.findOne('opd-1');

      expect(result).toBeDefined();
      expect(result.id).toBe('opd-1');
    });

    it('should throw NotFoundException when OPD record not found', async () => {
      (prismaService.oPDRecord.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('addPrescription', () => {
    it('should add prescription to OPD record', async () => {
      const prescriptionData = {
        medicineName: 'Paracetamol',
        dosage: '500mg',
        frequency: 'Twice daily',
      };

      (prismaService.prescription.create as jest.Mock).mockResolvedValue({
        id: 'prescription-1',
        ...prescriptionData,
      });

      const result = await service.addPrescription('opd-1', prescriptionData);

      expect(result).toBeDefined();
      expect(prismaService.prescription.create).toHaveBeenCalled();
    });
  });
});
