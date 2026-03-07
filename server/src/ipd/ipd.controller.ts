import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IPDService } from './ipd.service';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';

@ApiTags('IPD')
@Controller('ipd')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class IPDController {
  constructor(private readonly ipdService: IPDService) {}

  @Post()
  @ApiOperation({ summary: 'Create IPD admission' })
  create(@Body() body: { patientId: string; [key: string]: any }) {
    return this.ipdService.create(body.patientId, body);
  }

  @Get()
  @ApiOperation({ summary: 'Get all IPD admissions' })
  findAll(@Query() query: any) {
    return this.ipdService.findAll(
      query.page ? parseInt(query.page) : 1,
      query.limit ? parseInt(query.limit) : 10,
      query,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get IPD admission by ID' })
  findOne(@Param('id') id: string) {
    return this.ipdService.findOne(id);
  }

  @Post(':id/bed')
  @ApiOperation({ summary: 'Allocate bed to IPD admission' })
  allocateBed(@Param('id') id: string, @Body() body: { bedId: string }) {
    return this.ipdService.allocateBed(id, body.bedId);
  }

  @Post(':id/progress')
  @ApiOperation({ summary: 'Add daily progress note' })
  addProgressNote(
    @Param('id') id: string,
    @Body() body: { doctorId: string; [key: string]: any },
  ) {
    return this.ipdService.addProgressNote(id, body.doctorId, body);
  }
}
