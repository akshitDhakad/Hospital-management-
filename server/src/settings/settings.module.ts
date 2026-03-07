import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { AuthModule } from '../auth/auth.module';
import { SettingsController } from './settings.controller';

@Module({
  imports: [AdminModule, AuthModule],
  controllers: [SettingsController],
})
export class SettingsModule {}
