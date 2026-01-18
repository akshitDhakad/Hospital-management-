import { Module } from '@nestjs/common';
import { IPDController } from './ipd.controller';
import { IPDService } from './ipd.service';
import { BedsModule } from './beds/beds.module';

@Module({
  imports: [BedsModule],
  controllers: [IPDController],
  providers: [IPDService],
  exports: [IPDService],
})
export class IPDModule {}
