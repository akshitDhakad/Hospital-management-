import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DischargeService } from './discharge.service';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';

@ApiTags('Discharge')
@Controller('discharge')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class DischargeController {
  constructor(private readonly dischargeService: DischargeService) {}

  @Post()
  @ApiOperation({ summary: 'Create discharge record' })
  create(@Body() body: { ipdAdmissionId: string; [key: string]: any }) {
    return this.dischargeService.create(body.ipdAdmissionId, body);
  }

  @Get('icd-codes')
  @ApiOperation({ summary: 'Search ICD codes' })
  searchICDCodes(@Query('q') query: string) {
    return this.dischargeService.searchICDCodes(query);
  }
}
