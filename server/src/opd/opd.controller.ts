import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OPDService } from './opd.service';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';

@ApiTags('OPD')
@Controller('opd')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class OPDController {
  constructor(private readonly opdService: OPDService) {}

  @Post()
  @ApiOperation({ summary: 'Create OPD record' })
  create(@Body() body: { patientId: string; doctorId: string; [key: string]: any }) {
    return this.opdService.create(body.patientId, body.doctorId, body);
  }

  @Get()
  @ApiOperation({ summary: 'Get all OPD records' })
  findAll(@Query() query: any) {
    return this.opdService.findAll(
      query.page ? parseInt(query.page) : 1,
      query.limit ? parseInt(query.limit) : 10,
      query,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get OPD record by ID' })
  findOne(@Param('id') id: string) {
    return this.opdService.findOne(id);
  }

  @Post(':id/prescription')
  @ApiOperation({ summary: 'Add prescription to OPD record' })
  addPrescription(@Param('id') id: string, @Body() prescriptionData: any) {
    return this.opdService.addPrescription(id, prescriptionData);
  }
}
