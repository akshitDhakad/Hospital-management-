import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Billing')
@Controller('billing')
@UseGuards(JwtAuthGuard)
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
}
