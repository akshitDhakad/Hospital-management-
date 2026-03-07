import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Put,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';

@ApiTags('Patients')
@Controller('patients')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @ApiOperation({ summary: 'Register new patient' })
  create(@Body() createPatientDto: CreatePatientDto) {
    return this.patientsService.create(createPatientDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all patients with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.patientsService.findAll(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 10,
      search,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get patient by ID with full history' })
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }

  @Get('uhid/:uhid')
  @ApiOperation({ summary: 'Get patient by UHID' })
  findByUHID(@Param('uhid') uhid: string) {
    return this.patientsService.findByUHID(uhid);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update patient information' })
  update(@Param('id') id: string, @Body() updateData: Partial<CreatePatientDto>) {
    return this.patientsService.update(id, updateData);
  }

  @Get(':id/report/xml')
  @ApiOperation({ summary: 'Export patient report as XML' })
  async exportPatientReportXML(@Param('id') id: string, @Res() res: Response) {
    const report = await this.patientsService.generateXMLReport(id);

    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', `attachment; filename="patient-report-${id}.xml"`);
    res.send(report);
  }
}
