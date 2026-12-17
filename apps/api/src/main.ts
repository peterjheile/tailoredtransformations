import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const logger = new Logger('Bootstrap');

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });

  const config = app.get(ConfigService);
  const port = Number(config.get<string>('PORT') ?? '4000');

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port.');
  }

  app.setGlobalPrefix('api');
  app.enableShutdownHooks();

  await app.listen(port);

  logger.log(`Tailored Transformations API listening on port ${port}.`);
}

bootstrap().catch((error: unknown) => {
  logger.error(
    'Failed to start the API.',
    error instanceof Error ? error.stack : undefined,
  );

  process.exit(1);
});
