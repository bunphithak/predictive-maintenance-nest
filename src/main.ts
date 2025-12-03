import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable validation
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
  }));
  
  // Enable CORS
  app.enableCors();
  
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📊 API Endpoints:`);
  console.log(`   POST http://localhost:${port}/api/sensor-data`);
  console.log(`   GET  http://localhost:${port}/api/prediction`);
  console.log(`   GET  http://localhost:${port}/api/sensor-data`);
  console.log(`   DELETE http://localhost:${port}/api/sensor-data`);
}
bootstrap();
