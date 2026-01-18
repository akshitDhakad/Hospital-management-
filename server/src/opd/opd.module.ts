import { Module } from '@nestjs/common';
import { OPDController } from './opd.controller';
import { OPDService } from './opd.service';

@Module({
  controllers: [OPDController],
  providers: [OPDService],
  exports: [OPDService],
})
export class OPDModule {}
