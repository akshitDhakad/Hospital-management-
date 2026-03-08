import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StaffService } from './staff.service';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';

@ApiTags('Staff')
@Controller('staff')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @ApiOperation({ summary: 'Get all staff' })
  findAll() {
    return this.staffService.findAll();
  }

  @Get('doctors/list')
  @ApiOperation({ summary: 'Get all doctors (for OPD dropdown); includes inactive. Lazy-creates Staff for Doctor users without one.' })
  findDoctors() {
    return this.staffService.findDoctors();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get staff by ID' })
  findOne(@Param('id') id: string) {
    return this.staffService.findOne(id);
  }
}
