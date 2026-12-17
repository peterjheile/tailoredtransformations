import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import type { UploadObjectInput, UploadedObject } from './storage.types.js';

const UPLOAD_TIMEOUT_MS = 30_000;
const DELETE_TIMEOUT_MS = 10_000;

@Injectable()
export class StorageService implements OnModuleDestroy {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;

  constructor(configService: ConfigService) {
    this.bucket = configService.getOrThrow<string>('STORAGE_BUCKET');

    this.publicUrl = configService
      .getOrThrow<string>('STORAGE_PUBLIC_URL')
      .replace(/\/+$/, '');

    this.client = new S3Client({
      endpoint: configService.getOrThrow<string>('STORAGE_ENDPOINT'),
      region: configService.getOrThrow<string>('STORAGE_REGION'),
      credentials: {
        accessKeyId: configService.getOrThrow<string>('STORAGE_ACCESS_KEY_ID'),
        secretAccessKey: configService.getOrThrow<string>(
          'STORAGE_SECRET_ACCESS_KEY',
        ),
      },
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      maxAttempts: 3,
      retryMode: 'standard',
    });
  }

  async uploadObject(input: UploadObjectInput): Promise<UploadedObject> {
    const url = this.getPublicUrl(input.key);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType,
        ContentLength: input.body.length,
        CacheControl: input.cacheControl,
      }),
      {
        abortSignal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
      },
    );

    return {
      key: input.key,
      url,
    };
  }

  async deleteObject(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
      {
        abortSignal: AbortSignal.timeout(DELETE_TIMEOUT_MS),
      },
    );
  }

  getPublicUrl(key: string): string {
    const encodedKey = key
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');

    return `${this.publicUrl}/${encodedKey}`;
  }

  onModuleDestroy(): void {
    this.client.destroy();
  }
}
