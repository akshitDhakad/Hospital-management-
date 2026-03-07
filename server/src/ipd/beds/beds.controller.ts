import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BedsService } from './beds.service';
import { SessionAuthGuard } from '../../auth/guards/session-auth.guard';

@ApiTags('Beds')
@Controller('beds')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class BedsController {
  constructor(private readonly bedsService: BedsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all beds' })
  findAll(@Query() query: any) {
    return this.bedsService.findAll(query);
  }

  @Get('available')
  @ApiOperation({ summary: 'Get available beds' })
  getAvailable(@Query('ward') ward?: string) {
    return this.bedsService.getAvailableBeds(ward);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get bed by ID' })
  findOne(@Param('id') id: string) {
    return this.bedsService.findOne(id);
  }
}
