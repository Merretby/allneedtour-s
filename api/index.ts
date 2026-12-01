import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServer } from '../backend/src/app/server.js';

// Vercel entry point: reuse one Fastify app per warm function instance.
const appReady = createServer().then(async (app) => {
  await app.ready();
  return app;
});

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const app = await appReady;
  app.server.emit('request', req, res);
}
