import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EmailService } from './email.service.js';

const { sendMock } = vi.hoisted(() => ({
  sendMock: vi.fn(),
}));

vi.mock('resend', () => ({
  Resend: class {
    emails = {
      send: sendMock,
    };
  },
}));

describe('EmailService', () => {
  let service: EmailService;

  const emailOptions = {
    to: 'recipient@example.com',
    subject: 'Test email',
    text: 'Test message',
    html: '<p>Test message</p>',
    replyTo: 'reply@example.com',
  };

  beforeEach(async () => {
    sendMock.mockReset();

    const module = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: ConfigService,
          useValue: new ConfigService({
            RESEND_API_KEY: 're_test_key',
            EMAIL_FROM: 'test@example.com',
          }),
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return the email ID after successful submission', async () => {
    sendMock.mockResolvedValue({
      data: { id: 'email-123' },
      error: null,
    });

    const result = await service.send(emailOptions);

    expect(result).toBe('email-123');
  });

  it('should send the correct email payload', async () => {
    sendMock.mockResolvedValue({
      data: { id: 'email-123' },
      error: null,
    });

    await service.send(emailOptions);

    expect(sendMock).toHaveBeenCalledExactlyOnceWith(
      {
        from: 'test@example.com',
        ...emailOptions,
      },
      {
        signal: expect.any(AbortSignal),
      },
    );
  });

  it('should configure a 10-second request timeout', async () => {
    const timeoutSpy = vi.spyOn(AbortSignal, 'timeout');

    sendMock.mockResolvedValue({
      data: { id: 'email-123' },
      error: null,
    });

    try {
      await service.send(emailOptions);

      expect(timeoutSpy).toHaveBeenCalledWith(10_000);
    } finally {
      timeoutSpy.mockRestore();
    }
  });

  it('should reject an unsuccessful email submission', async () => {
    sendMock.mockResolvedValue({
      data: null,
      error: {
        name: 'validation_error',
        message: 'Invalid recipient',
      },
    });

    await expect(service.send(emailOptions)).rejects.toThrow(
      'Failed to send email.',
    );
  });

  it('should reject a response without email data', async () => {
    sendMock.mockResolvedValue({
      data: null,
      error: null,
    });

    await expect(service.send(emailOptions)).rejects.toThrow(
      'Failed to send email.',
    );
  });

  it('should reject an empty API key', () => {
    const config = new ConfigService({
      RESEND_API_KEY: ' ',
      EMAIL_FROM: 'test@example.com',
    });

    expect(() => new EmailService(config)).toThrow(
      'RESEND_API_KEY cannot be empty.',
    );
  });

  it('should reject an empty sender address', () => {
    const config = new ConfigService({
      RESEND_API_KEY: 're_test_key',
      EMAIL_FROM: ' ',
    });

    expect(() => new EmailService(config)).toThrow(
      'EMAIL_FROM cannot be empty.',
    );
  });
});
