import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { PrismaService } from '../prisma/prisma.service';

describe('PatientsService', () => {
  let service: PatientsService;
  let prismaService: PrismaService;

  const mockPatient = {
    id: 'patient-1',
    uhid: 'UHID2024000001',
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: new Date('1990-01-01'),
    gender: 'MALE',
    mobile: '9876543210',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientsService,
        {
          provide: PrismaService,
          useValue: {
            patient: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<PatientsService>(PatientsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('generateUHID', () => {
    it('should generate unique UHID with year prefix', async () => {
      const year = new Date().getFullYear();
      (prismaService.patient.count as jest.Mock).mockResolvedValue(0);

      const uhid = await service.generateUHID();

      expect(uhid).toContain(`UHID${year}`);
      expect(uhid.length).toBeGreaterThan(10);
    });
  });

  describe('create', () => {
    it('should create a new patient with generated UHID', async () => {
      const createDto = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-01-01',
        gender: 'MALE',
        mobile: '9876543210',
      };

      (prismaService.patient.count as jest.Mock).mockResolvedValue(0);
      (prismaService.patient.create as jest.Mock).mockResolvedValue(mockPatient);

      const result = await service.create(createDto);

      expect(result).toBeDefined();
      expect(prismaService.patient.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated list of patients', async () => {
      (prismaService.patient.findMany as jest.Mock).mockResolvedValue([mockPatient]);
      (prismaService.patient.count as jest.Mock).mockResolvedValue(1);

      const result = await service.findAll(1, 10);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should filter patients by search term', async () => {
      (prismaService.patient.findMany as jest.Mock).mockResolvedValue([mockPatient]);
      (prismaService.patient.count as jest.Mock).mockResolvedValue(1);

      const result = await service.findAll(1, 10, 'John');

      expect(prismaService.patient.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.any(Array),
          }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return patient with full details', async () => {
      (prismaService.patient.findUnique as jest.Mock).mockResolvedValue(mockPatient);

      const result = await service.findOne('patient-1');

      expect(result).toBeDefined();
      expect(result.id).toBe('patient-1');
    });

    it('should throw NotFoundException when patient not found', async () => {
      (prismaService.patient.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByUHID', () => {
    it('should return patient by UHID', async () => {
      (prismaService.patient.findUnique as jest.Mock).mockResolvedValue(mockPatient);

      const result = await service.findByUHID('UHID2024000001');

      expect(result).toBeDefined();
      expect(result.uhid).toBe('UHID2024000001');
    });
  });

  describe('update', () => {
    it('should update patient information', async () => {
      (prismaService.patient.findUnique as jest.Mock).mockResolvedValue(mockPatient);
      (prismaService.patient.update as jest.Mock).mockResolvedValue({
        ...mockPatient,
        firstName: 'Jane',
      });

      const result = await service.update('patient-1', { firstName: 'Jane' });

      expect(result.firstName).toBe('Jane');
      expect(prismaService.patient.update).toHaveBeenCalled();
    });
  });
});
