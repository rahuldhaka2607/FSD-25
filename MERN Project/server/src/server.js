import app from './app.js';
import { env, validateEnv } from './config/env.js';

function startServer() {
  validateEnv();

  const server = app.listen(env.port, () => {
    console.log(`CampusPlus API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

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

startServer();
