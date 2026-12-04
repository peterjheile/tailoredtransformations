import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    this.resend = new Resend(this.config.getOrThrow<string>('RESEND_API_KEY'));

    this.from = this.config.getOrThrow<string>('EMAIL_FROM');
  }

  async send(options: SendEmailOptions): Promise<string> {
    const { data, error } = await this.resend.emails.send({
      from: this.from,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      replyTo: options.replyTo,
    });

    if (error || !data) {
      this.logger.error(
        `Email submission failed: ${error?.name ?? 'Unknown error'}`,
      );

      throw new Error('Failed to send email.');
    }

    this.logger.log(`Email accepted: ${data.id}`);

    return data.id;
  }
}
