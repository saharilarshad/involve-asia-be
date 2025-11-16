import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app/app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { json, urlencoded } from 'express';
import { ConfigService } from '@nestjs/config';
import { swaggerSetup } from './swagger';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import {logger} from "./common/utils/logger"


async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger });

  app.setGlobalPrefix('api/v1');

  app.use(cookieParser());

  app.useGlobalInterceptors(new TransformInterceptor());
  app.getHttpAdapter().getInstance().set('etag', false)
  app.useGlobalPipes(new ValidationPipe({ transform: true }))
  app.use(json({ limit: '50mb' }))
  app.use(urlencoded({ extended: true, limit: '50mb' }))


  const configService = app.get<ConfigService>(ConfigService)
  const config = configService.get('app')

  const allowedOriginsRaw = config.allowOrigins;
  const allowedOrigins = Array.isArray(allowedOriginsRaw)
    ? allowedOriginsRaw
    : Object.values(allowedOriginsRaw);

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })


  // app.useStaticAssets(join(__dirname, '..', 'uploads'), {
  //   prefix: '/uploads/',
  // });

  swaggerSetup(app, config)

  app.enableShutdownHooks()
  await app.listen(config.port ?? 3001);
  new Logger.log(`${config.name} app running on port ${config.port}`)

}
bootstrap();
