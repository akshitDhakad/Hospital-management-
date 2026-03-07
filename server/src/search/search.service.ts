import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const DEFAULT_LIMIT = 8;

export type GlobalSearchResult = {
  patients: { id: string; uhid: string; firstName: string; lastName: string; mobile: string }[];
  staff: { id: string; employeeId: string; firstName: string; lastName: string; designation?: string }[];
  opdRecords: { id: string; tokenNumber: number; patientName: string; consultationDate: Date }[];
  ipdAdmissions: { id: string; admissionNumber: string; patientName: string; status: string }[];
};

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async globalSearch(q: string, limit = DEFAULT_LIMIT): Promise<GlobalSearchResult> {
    const term = q?.trim();
    if (!term || term.length < 2) {
      return { patients: [], staff: [], opdRecords: [], ipdAdmissions: [] };
    }

    const [patients, staff, opdRecords, ipdAdmissions] = await Promise.all([
      this.searchPatients(term, limit),
      this.searchStaff(term, limit),
      this.searchOPDRecords(term, limit),
      this.searchIPDAdmissions(term, limit),
    ]);

    return { patients, staff, opdRecords, ipdAdmissions };
  }

  private async searchPatients(term: string, limit: number) {
    const list = await this.prisma.patient.findMany({
      where: {
        OR: [
          { uhid: { contains: term, mode: 'insensitive' } },
          { firstName: { contains: term, mode: 'insensitive' } },
          { lastName: { contains: term, mode: 'insensitive' } },
          { mobile: { contains: term, mode: 'insensitive' } },
        ],
      },
      take: limit,
      select: { id: true, uhid: true, firstName: true, lastName: true, mobile: true },
    });
    return list;
  }

  private async searchStaff(term: string, limit: number) {
    const list = await this.prisma.staff.findMany({
      where: {
        isActive: true,
        OR: [
          { employeeId: { contains: term, mode: 'insensitive' } },
          { firstName: { contains: term, mode: 'insensitive' } },
          { lastName: { contains: term, mode: 'insensitive' } },
          { email: { contains: term, mode: 'insensitive' } },
          { designation: { contains: term, mode: 'insensitive' } },
        ],
      },
      take: limit,
      select: { id: true, employeeId: true, firstName: true, lastName: true, designation: true },
    });
    return list;
  }

  private async searchOPDRecords(term: string, limit: number) {
    const tokenNum = parseInt(term, 10);
    const isNum = !Number.isNaN(tokenNum);

    const records = await this.prisma.oPDRecord.findMany({
      where: {
        OR: [
          ...(isNum ? [{ tokenNumber: tokenNum }] : []),
          { chiefComplaint: { contains: term, mode: 'insensitive' } },
          { diagnosis: { contains: term, mode: 'insensitive' } },
          {
            patient: {
              OR: [
                { firstName: { contains: term, mode: 'insensitive' } },
                { lastName: { contains: term, mode: 'insensitive' } },
                { uhid: { contains: term, mode: 'insensitive' } },
              ],
            },
          },
        ],
      },
      take: limit,
      orderBy: { consultationDate: 'desc' },
      include: {
        patient: { select: { firstName: true, lastName: true } },
      },
    });

    return records.map((r) => ({
      id: r.id,
      tokenNumber: r.tokenNumber,
      patientName: `${r.patient.firstName} ${r.patient.lastName}`.trim(),
      consultationDate: r.consultationDate,
    }));
  }

  private async searchIPDAdmissions(term: string, limit: number) {
    const admissions = await this.prisma.iPDAdmission.findMany({
      where: {
        OR: [
          { admissionNumber: { contains: term, mode: 'insensitive' } },
          { chiefComplaint: { contains: term, mode: 'insensitive' } },
          { diagnosis: { contains: term, mode: 'insensitive' } },
          {
            patient: {
              OR: [
                { firstName: { contains: term, mode: 'insensitive' } },
                { lastName: { contains: term, mode: 'insensitive' } },
                { uhid: { contains: term, mode: 'insensitive' } },
              ],
            },
          },
        ],
      },
      take: limit,
      orderBy: { admissionDate: 'desc' },
      include: {
        patient: { select: { firstName: true, lastName: true } },
      },
    });

    return admissions.map((a) => ({
      id: a.id,
      admissionNumber: a.admissionNumber,
      patientName: `${a.patient.firstName} ${a.patient.lastName}`.trim(),
      status: a.status,
    }));
  }
}
