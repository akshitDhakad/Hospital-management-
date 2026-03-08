import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { IoAdapter } from '@nestjs/platform-socket.io';
import session = require('express-session');
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';
import { PrismaSessionStore } from './session/prisma-session.store';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // WebSocket: use Socket.IO adapter for real-time notifications/chat
  app.useWebSocketAdapter(new IoAdapter(app));

  // Session middleware (cookie-based auth) — must run before routes
  const prisma = app.get(PrismaService);
  const sessionStore = new PrismaSessionStore(prisma);
  const sessionSecret = process.env.SESSION_SECRET || process.env.JWT_SECRET || 'change-me-in-production';
  const isProduction = process.env.NODE_ENV === 'production';
  const cookieMaxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

  app.use(
    session({
      store: sessionStore,
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      name: 'hms.sid',
      cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'strict' : 'lax',
        maxAge: cookieMaxAge,
      },
    }),
  );

  // Enable CORS
  const frontendUrl = process.env.FRONTEND_URL || process.env.CORS_ORIGIN;
  const allowedOrigins = frontendUrl
    ? frontendUrl.split(',').map((url) => url.trim())
    : ['http://localhost:3001', 'http://localhost:3039', 'http://localhost:3000', 'http://localhost:5173'];

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        if (process.env.NODE_ENV !== 'production' && origin.startsWith('http://localhost:')) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // API prefix
  app.setGlobalPrefix('api');

  // Static uploads (chat attachments) - served at /uploads
  const express = require('express') as typeof import('express');
  app.use('/uploads', express.static(join(process.cwd(), 'uploads')));

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Hospital Management System API')
    .setDescription('Complete HMS API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger docs available at: http://localhost:${port}/api/docs`);
}

bootstrap();
