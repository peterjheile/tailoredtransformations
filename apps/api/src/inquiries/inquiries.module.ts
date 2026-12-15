import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { EmailModule } from '../email/email.module.js';
import { InquiryApiKeyGuard } from './guards/inquiry-api-key.guard.js';
import { AdminInquiriesController } from './admin-inquiries.controller.js';
import { InquiriesController } from './inquiries.controller.js';
import { InquiriesService } from './inquiries.service.js';
import { InquiryNotificationService } from './inquiry-notification.service.js';
import { InquiryRateLimitGuard } from './guards/inquiry-rate-limit.guard.js';

@Module({
  imports: [DatabaseModule, AuthModule, EmailModule],
  controllers: [InquiriesController, AdminInquiriesController],
  providers: [
    InquiriesService,
    InquiryApiKeyGuard,
    InquiryRateLimitGuard,
    InquiryNotificationService,
  ],
})
export class InquiriesModule {}
