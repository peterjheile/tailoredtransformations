import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

const EMAIL_TIMEOUT_MS = 10_000;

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
    const apiKey = this.config.getOrThrow<string>('RESEND_API_KEY').trim();

    this.from = this.config.getOrThrow<string>('EMAIL_FROM').trim();

    if (!apiKey) {
      throw new Error('RESEND_API_KEY cannot be empty.');
    }

    if (!this.from) {
      throw new Error('EMAIL_FROM cannot be empty.');
    }

    this.resend = new Resend(apiKey);
  }

  async send(options: SendEmailOptions): Promise<string> {
    const signal = AbortSignal.timeout(EMAIL_TIMEOUT_MS);

    const { data, error } = await this.resend.emails.send(
      {
        from: this.from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
        replyTo: options.replyTo,
      },
      {
        signal,
      },
    );

    if (error || !data) {
      this.logger.error(
        signal.aborted
          ? 'Email submission timed out.'
          : `Email submission failed: ${error?.name ?? 'Unknown error'}`,
      );

      throw new Error('Failed to send email.');
    }

    this.logger.log(`Email accepted: ${data.id}`);

    return data.id;
  }
}
