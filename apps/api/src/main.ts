import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Pastikan folder uploads ada (gunakan /tmp di Vercel serverless karena cwd read-only)
  const uploadsDir = process.env.VERCEL
    ? join('/tmp', 'uploads')
    : join(process.cwd(), 'uploads');
  try {
    if (!existsSync(uploadsDir)) {
      mkdirSync(uploadsDir, { recursive: true });
    }
    // Serve file upload secara statis (untuk video & foto bahan)
    app.useStaticAssets(uploadsDir, {
      prefix: '/uploads/',
    });
  } catch (err) {
    logger.warn(`Melewati pembuatan folder uploads lokal: ${(err as Error).message}`);
  }

  // Healthcheck root path agar kunjungan langsung ke domain BE tidak 404
  app.getHttpAdapter().get('/', (_req: any, res: any) => {
    res.json({
      status: 'ok',
      service: 'Warisan Sendok API',
      docs: '/api/docs',
    });
  });

  // Enable CORS
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Global Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('🍳 DapurTikTok API - Resep & Video Masak')
    .setDescription(
      'API Backend untuk platform video tutorial resep masakan ala TikTok, mendukung unggah video, foto bahan-bahan, interaksi komentar, suka, dan autentikasi OTP/Google OAuth.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Authentication', 'Registrasi OTP, Google OAuth & Login')
    .addTag('Recipes (TikTok Video Posts)', 'Video tutorial masak, foto bahan & instruksi')
    .addTag('Comments', 'Komentar video & balasan komentar')
    .addTag('Users & Creators', 'Profil creator, followers, & simpan resep favorit')
    .addTag('Uploads (Media Files)', 'Upload file video MP4 dan foto bahan JPG/PNG')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'DapurTikTok API Documentation',
  });

  const port = process.env.PORT || 4000;
  await app.listen(port);

  logger.log(`🚀 Aplikasi berjalan pada: http://localhost:${port}/api`);
  logger.log(`📚 Dokumentasi Swagger: http://localhost:${port}/api/docs`);
}

bootstrap();

