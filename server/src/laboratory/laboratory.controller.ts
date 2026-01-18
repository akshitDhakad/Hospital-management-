import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LaboratoryService } from './laboratory.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Laboratory')
@Controller('laboratory')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LaboratoryController {
  constructor(private readonly laboratoryService: LaboratoryService) {}

  @Get('tests')
  @ApiOperation({ summary: 'Get all lab tests' })
  findAllTests() {
    return this.laboratoryService.findAllTests();
  }

  @Post('requests')
  @ApiOperation({ summary: 'Create test request' })
  createRequest(@Body() body: { patientId: string; testId: string; requestedBy: string }) {
    return this.laboratoryService.createTestRequest(body.patientId, body.testId, body.requestedBy);
  }

  @Post('requests/:id/collect')
  @ApiOperation({ summary: 'Mark sample as collected' })
  collectSample(@Param('id') id: string) {
    return this.laboratoryService.updateSampleCollection(id);
  }

  @Post('requests/:id/result')
  @ApiOperation({ summary: 'Enter test result' })
  enterResult(@Param('id') id: string, @Body() body: any) {
    return this.laboratoryService.enterResult(id, body, body.reportedBy);
  }

  @Get('patients/:patientId')
  @ApiOperation({ summary: 'Get patient test history' })
  getPatientTests(@Param('patientId') patientId: string) {
    return this.laboratoryService.getPatientTests(patientId);
  }
}
