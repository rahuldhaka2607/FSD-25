import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env, validateEnv } from './config/env.js';
import { seedIfEmpty } from '../scripts/seed.js';

async function startServer() {
  validateEnv();
  await connectDatabase();

  if (process.env.AUTO_SEED_IF_EMPTY === 'true') {
    const seedResult = await seedIfEmpty();
    if (!seedResult.skipped) {
      console.log('Initial CampusPlus seed completed:', seedResult);
    }
  }

  const server = app.listen(env.port, () => {
    console.log(`CampusPlus API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Closing CampusPlus API gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE' && !env.isProduction) {
      const fallbackPort = env.port + 1;
      console.warn(`Port ${env.port} is in use; retrying on port ${fallbackPort}...`);
      app.listen(fallbackPort, () => {
        console.log(`CampusPlus API listening on http://localhost:${fallbackPort} (${env.nodeEnv})`);
      });
    } else {
      console.error('Server startup error:', error);
      process.exit(1);
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start CampusPlus API:', err.message);
  process.exit(1);
});
