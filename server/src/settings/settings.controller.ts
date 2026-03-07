import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { AdminService } from '../admin/admin.service';

/**
 * Public settings: any authenticated user can read (e.g. hospital name, logo).
 * Write operations remain under AdminController (super admin only).
 */
@ApiTags('Settings')
@Controller('settings')
@UseGuards(SessionAuthGuard)
@ApiBearerAuth()
export class SettingsController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  @ApiOperation({ summary: 'Get public system settings (hospital name, logo)' })
  getPublicSettings() {
    return this.adminService.getSystemSettings();
  }
}
