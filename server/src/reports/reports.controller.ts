import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';

@ApiTags('Reports')
@Controller('reports')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('daily-collection')
  @ApiOperation({ summary: 'Get daily collection report' })
  getDailyCollection(@Query('date') date: string) {
    return this.reportsService.getDailyCollection(new Date(date || Date.now()));
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get statistics' })
  getStatistics(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.reportsService.getStatistics(
      new Date(startDate || Date.now()),
      new Date(endDate || Date.now()),
    );
  }
}
