import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module.js';
import { DatabaseModule } from '../database/database.module.js';

import { ServicesController } from './services.controller.js';
import { AdminServicesController } from './admin-services.controller.js';
import { ServicesService } from './services.service.js';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ServicesController, AdminServicesController],
  providers: [ServicesService],
})
export class ServicesModule {}
