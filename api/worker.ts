import 'reflect-metadata';
import { createServer } from 'node:http';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { httpServerHandler } from 'cloudflare:node';

interface Env {
  HYPERDRIVE: { connectionString: string };
  JWT_SECRET: string;
  CORS_ORIGIN: string;
}

const port = 8080;
type HttpHandler = ReturnType<typeof httpServerHandler>;
type WorkerRequest = Parameters<NonNullable<HttpHandler['fetch']>>[0];
type WorkerContext = Parameters<NonNullable<HttpHandler['fetch']>>[2];
let handlerPromise: Promise<HttpHandler> | undefined;

async function createHandler(env: Env) {
  if (!env.HYPERDRIVE.connectionString || !env.JWT_SECRET || !env.CORS_ORIGIN) {
    throw new Error(
      'HYPERDRIVE, JWT_SECRET, and CORS_ORIGIN must be configured',
    );
  }

  process.env.DATABASE_URL = env.HYPERDRIVE.connectionString;
  process.env.JWT_SECRET = env.JWT_SECRET;
  process.env.CORS_ORIGIN = env.CORS_ORIGIN;

  const { AppModule } = await import('./dist/app.module.js');
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: env.CORS_ORIGIN.split(','), credentials: true });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();

  const server = createServer(app.getHttpAdapter().getInstance());
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, resolve);
  });

  return httpServerHandler({ port });
}

export default {
  async fetch(
    request: WorkerRequest,
    env: Env,
    ctx: WorkerContext,
  ): Promise<Response> {
    handlerPromise ??= createHandler(env);
    const initialization = handlerPromise;
    let handler: HttpHandler;
    try {
      handler = await initialization;
    } catch (error) {
      if (handlerPromise === initialization) handlerPromise = undefined;
      throw error;
    }

    if (!handler.fetch)
      throw new Error('Cloudflare Node HTTP handler does not expose fetch');
    return handler.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
