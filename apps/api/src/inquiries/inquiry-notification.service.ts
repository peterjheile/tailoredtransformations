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
    this.recipient = configService
      .getOrThrow<string>('INQUIRY_NOTIFICATION_EMAIL')
      .trim();

    if (!this.recipient) {
      throw new Error('INQUIRY_NOTIFICATION_EMAIL must not be empty.');
    }

    const adminBaseUrl = new URL(
      configService.getOrThrow<string>('ADMIN_BASE_URL'),
    );

    if (!['http:', 'https:'].includes(adminBaseUrl.protocol)) {
      throw new Error('ADMIN_BASE_URL must use HTTP or HTTPS.');
    }

    if (
      configService.get<string>('NODE_ENV') === 'production' &&
      adminBaseUrl.protocol !== 'https:'
    ) {
      throw new Error('ADMIN_BASE_URL must use HTTPS in production.');
    }

    if (
      adminBaseUrl.username ||
      adminBaseUrl.password ||
      adminBaseUrl.search ||
      adminBaseUrl.hash
    ) {
      throw new Error('ADMIN_BASE_URL contains unsupported URL components.');
    }

    this.adminBaseUrl = adminBaseUrl.href.replace(/\/+$/, '');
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
