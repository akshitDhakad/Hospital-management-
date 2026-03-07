import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DischargeController } from './discharge.controller';
import { DischargeService } from './discharge.service';

@Module({
  imports: [AuthModule],
  controllers: [DischargeController],
  providers: [DischargeService],
  exports: [DischargeService],
})
export class DischargeModule {}
