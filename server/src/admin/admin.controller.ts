import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(SessionAuthGuard, RolesGuard)
@ApiBearerAuth()
@Roles('SUPER_ADMIN')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // User Management
  @Get('users')
  @ApiOperation({ summary: 'Get all users (Super Admin only)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'roleCode', required: false, type: String })
  getAllUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('roleCode') roleCode?: string,
  ) {
    return this.adminService.getAllUsers(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
      roleCode,
    );
  }

  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Toggle user status (block/unblock)' })
  toggleUserStatus(@Param('id') id: string, @Body('isActive') isActive: boolean) {
    return this.adminService.toggleUserStatus(id, isActive);
  }

  // Branch Management
  @Get('branches')
  @ApiOperation({ summary: 'Get all branches' })
  getAllBranches() {
    return this.adminService.getAllBranches();
  }

  @Post('branches')
  @ApiOperation({ summary: 'Create a new branch' })
  createBranch(
    @Body()
    data: {
      name: string;
      code: string;
      address?: string;
      phone?: string;
      email?: string;
    },
  ) {
    return this.adminService.createBranch(data);
  }

  @Put('branches/:id')
  @ApiOperation({ summary: 'Update a branch' })
  updateBranch(
    @Param('id') id: string,
    @Body()
    data: {
      name?: string;
      code?: string;
      address?: string;
      phone?: string;
      email?: string;
      isActive?: boolean;
    },
  ) {
    return this.adminService.updateBranch(id, data);
  }

  @Delete('branches/:id')
  @ApiOperation({ summary: 'Delete a branch' })
  deleteBranch(@Param('id') id: string) {
    return this.adminService.deleteBranch(id);
  }

  // System Settings
  @Get('settings')
  @ApiOperation({ summary: 'Get system settings' })
  getSystemSettings() {
    return this.adminService.getSystemSettings();
  }

  @Put('settings')
  @ApiOperation({ summary: 'Update system settings' })
  updateSystemSettings(
    @Body()
    data: {
      hospitalName?: string;
      logo?: string;
    },
  ) {
    return this.adminService.updateSystemSettings(data);
  }
}
