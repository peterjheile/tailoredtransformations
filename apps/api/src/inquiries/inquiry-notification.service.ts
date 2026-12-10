import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EmailService } from '../email/email.service.js';
import {
  createInquiryNotification,
  type InquiryNotificationData,
} from './templates/inquiry-notification.template.js';

@Injectable()
export class InquiryNotificationService {
  private readonly recipient: string;
  private readonly adminBaseUrl: string;

  constructor(
    private readonly emailService: EmailService,
    configService: ConfigService,
  ) {
    this.recipient = configService.getOrThrow<string>(
      'INQUIRY_NOTIFICATION_EMAIL',
    );

    this.adminBaseUrl = configService
      .getOrThrow<string>('ADMIN_BASE_URL')
      .replace(/\/+$/, '');
  }

  async send(inquiry: InquiryNotificationData): Promise<void> {
    const adminUrl = `${this.adminBaseUrl}/inquiries/${encodeURIComponent(inquiry.id)}`;

    const notification = createInquiryNotification(inquiry, adminUrl);

    await this.emailService.send({
      to: this.recipient,
      subject: notification.subject,
      text: notification.text,
      html: notification.html,
      replyTo: inquiry.email,
    });
  }
}
