import { Controller, Get, Post, Put, Body, Param, Query, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EmergencyService } from './emergency.service';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';

@ApiTags('Emergency')
@Controller('emergency')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class EmergencyController {
  constructor(private readonly emergencyService: EmergencyService) {}

  @Post()
  @ApiOperation({ summary: 'Create emergency request' })
  create(@Body() body: { patientId: string; [key: string]: unknown }) {
    return this.emergencyService.create(body.patientId, body);
  }

  @Get()
  @ApiOperation({ summary: 'List emergency requests' })
  findAll(@Query() query: { page?: string; limit?: string; status?: string; priority?: string; patientId?: string }) {
    const page = query.page ? parseInt(query.page, 10) : 1;
    const limit = query.limit ? parseInt(query.limit, 10) : 10;
    const filters: { status?: string; priority?: string; patientId?: string } = {};
    if (query.status) filters.status = query.status;
    if (query.priority) filters.priority = query.priority;
    if (query.patientId) filters.patientId = query.patientId;
    return this.emergencyService.findAll(page, limit, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get emergency request by ID' })
  findOne(@Param('id') id: string) {
    return this.emergencyService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update emergency request' })
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.emergencyService.update(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete emergency request' })
  remove(@Param('id') id: string) {
    return this.emergencyService.remove(id);
  }
}
