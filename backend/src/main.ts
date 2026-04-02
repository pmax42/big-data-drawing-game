import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as bodyParser from 'body-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // CORS configuration
  const allowedOrigins = process.env.CORS_ORIGINS?.split(',') || [
    'http://localhost:4200',
    'http://localhost:3000',
  ];
  app.enableCors({
    origin: allowedOrigins,
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  });
  
  // Configuration Swagger
  const config = new DocumentBuilder()
    .setTitle('Pictionary-Like Game API')
    .setDescription('API documentation for the Pictionary-Like drawing game')
    .setVersion('1.0')
    .addTag('users', 'User management endpoints')
    .addTag('words', 'Word management endpoints')
    .addTag('games', 'Game management endpoints')
    .addTag('data-visualization', 'Data visualization and analytics endpoints')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
  
  // Récupération du port depuis la configuration
  const configService = app.get(ConfigService);
  const port = configService.get('PORT') || 3000;
  app.use(bodyParser.json({ limit: '10mb' }));
  app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
  app.setGlobalPrefix('api');
  await app.listen(port);
  console.log(`Application démarrée sur le port ${port}`);
  console.log(`API documentation available at http://localhost:${port}/api/docs`);
}
bootstrap();
