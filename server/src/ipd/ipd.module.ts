import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { IPDController } from './ipd.controller';
import { IPDService } from './ipd.service';
import { BedsModule } from './beds/beds.module';

@Module({
  imports: [AuthModule, BedsModule],
  controllers: [IPDController],
  providers: [IPDService],
  exports: [IPDService],
})
export class IPDModule {}
