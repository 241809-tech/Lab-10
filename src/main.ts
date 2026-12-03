import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RequestPipelineExceptionFilter } from './pipeline';
import { createStore } from '../server';
import * as path from 'node:path';

async function bootstrap() {
  const databasePath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'store.sqlite');
  const upstream = createStore(databasePath);
  await new Promise<void>((resolve, reject) => {
    upstream.once('error', reject);
    upstream.listen(0, '127.0.0.1', resolve);
  });

  const address = upstream.address();
  if (!address || typeof address === 'string') throw new Error('Could not start the store API.');
  process.env.LEGACY_UPSTREAM_URL = `http://127.0.0.1:${address.port}`;

  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new RequestPipelineExceptionFilter());
  app.enableShutdownHooks();
  const port = Number(process.env.PORT || 3000);
  await app.listen(port, '127.0.0.1');

  const shutdown = async () => {
    await app.close();
    await new Promise<void>(resolve => upstream.close(() => resolve()));
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  console.log(`Orbit Supply (NestJS): http://127.0.0.1:${port}`);
  console.log('Pipeline: middleware -> guard -> interceptor -> pipe -> controller -> exception filter');
}

bootstrap().catch(error => {
  console.error(error);
  process.exit(1);
});