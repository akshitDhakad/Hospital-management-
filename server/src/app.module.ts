import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { StaffModule } from './staff/staff.module';
import { PatientsModule } from './patients/patients.module';
import { OPDModule } from './opd/opd.module';
import { EmergencyModule } from './emergency/emergency.module';
import { IPDModule } from './ipd/ipd.module';
import { BillingModule } from './billing/billing.module';
import { LaboratoryModule } from './laboratory/laboratory.module';
import { DischargeModule } from './discharge/discharge.module';
import { ReportsModule } from './reports/reports.module';
import { AdminModule } from './admin/admin.module';
import { SearchModule } from './search/search.module';
import { ChatModule } from './chat/chat.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SettingsModule } from './settings/settings.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    RolesModule,
    StaffModule,
    PatientsModule,
    OPDModule,
    EmergencyModule,
    IPDModule,
    BillingModule,
    LaboratoryModule,
    DischargeModule,
    ReportsModule,
    AdminModule,
    SearchModule,
    ChatModule,
    NotificationsModule,
    SettingsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
