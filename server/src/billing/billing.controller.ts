import { Controller, Get, Post, Body, Param, Query, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { BillingService } from './billing.service';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';

@ApiTags('Billing')
@Controller('billing')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('opd')
  @ApiOperation({ summary: 'Create OPD bill' })
  createOPDBill(@Body() body: { opdRecordId: string; items: any[]; discount?: number; taxRate?: number }) {
    return this.billingService.createOPDBill(
      body.opdRecordId,
      body.items,
      body.discount || 0,
      body.taxRate || 0,
    );
  }

  @Post('ipd')
  @ApiOperation({ summary: 'Create IPD bill' })
  createIPDBill(@Body() body: { ipdAdmissionId: string; items: any[]; discount?: number; taxRate?: number }) {
    return this.billingService.createIPDBill(
      body.ipdAdmissionId,
      body.items,
      body.discount || 0,
      body.taxRate || 0,
    );
  }

  @Post('payment')
  @ApiOperation({ summary: 'Process payment' })
  processPayment(@Body() body: { billId: string; type: 'OPD' | 'IPD'; [key: string]: any }) {
    return this.billingService.processPayment(body.billId, body.type, body);
  }

  @Get('patient/:patientId')
  @ApiOperation({ summary: 'Get all bills for a patient' })
  getPatientBills(@Param('patientId') patientId: string) {
    return this.billingService.getPatientBills(patientId);
  }

  @Get(':billId/pdf')
  @ApiOperation({ summary: 'Download bill as PDF' })
  async downloadBillPDF(
    @Param('billId') billId: string,
    @Query('type') type: 'OPD' | 'IPD',
    @Res() res: Response,
  ) {
    const bill = await this.billingService.getBillById(billId, type);

    // Simple PDF generation (can be enhanced with pdfkit or puppeteer)
    // For now, return JSON - frontend can handle PDF generation
    // In production, use a library like pdfkit or puppeteer
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="bill-${bill.billNumber}.json"`);
    res.json(bill);
  }
}
