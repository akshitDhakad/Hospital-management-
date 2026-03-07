import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { SearchService } from './search.service';

@ApiTags('Search')
@Controller('search')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: 'Global application search (patients, staff, OPD, IPD)' })
  @ApiQuery({ name: 'q', required: true, type: String, description: 'Search term (min 2 chars)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Max results per category (default 8)' })
  async globalSearch(
    @Query('q') q: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    return this.searchService.globalSearch(q ?? '', limitNum);
  }
}
