import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { ImagesModule } from '../images/images.module.js';
import { StorageModule } from '../storage/storage.module.js';

import { ServicesController } from './services.controller.js';
import { AdminServicesController } from './admin-services.controller.js';
import { ServicesService } from './services.service.js';

@Module({
  imports: [DatabaseModule, AuthModule, ImagesModule, StorageModule],
  controllers: [ServicesController, AdminServicesController],
  providers: [ServicesService],
})
export class ServicesModule {}
