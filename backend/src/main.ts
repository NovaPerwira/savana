import './env.js';
import 'reflect-metadata';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { appConfig } from './config/app.config.js';

async function bootstrap() {
  const config = appConfig();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({ origin: config.corsOrigins });
  // Reject unknown fields and convert "12" to 12, so DTOs are the only way data gets in.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  const uploads = resolve(config.uploadsDir);
  mkdirSync(uploads, { recursive: true });
  // Uploads are served from the same origin as the website and the CMS, so a file must never be able to run script there:
  // no content sniffing, and an SVG opened on its own is sandboxed (as an <img> it never runs script anyway).
  app.useStaticAssets(uploads, {
    prefix: '/storage',
    setHeaders: (res, filePath) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (filePath.toLowerCase().endsWith('.svg')) {
        res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
      }
    },
  });

  await app.listen(config.port);
}

void bootstrap();
