import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { OPDController } from './opd.controller';
import { OPDService } from './opd.service';

@Module({
  imports: [AuthModule],
  controllers: [OPDController],
  providers: [OPDService],
  exports: [OPDService],
})
export class OPDModule {}
