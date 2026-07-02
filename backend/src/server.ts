import 'dotenv/config';
import app from './app';
import http from 'http';
import { client } from './db';
import { redis } from './config/redis';
import logger from './utils/logger';

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

async function startServer() {
  server.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
  });
}

const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    logger.info('HTTP server closed.');
    try {
      await client.end();
      logger.info('Database connection closed.');
      await redis.quit();
      logger.info('Redis connection closed.');
      process.exit(0);
    } catch (err) {
      logger.error(err, 'Error during shutdown');
      process.exit(1);
    }
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

startServer().catch((err) => {
  logger.error(err, 'Failed to start server');
  process.exit(1);
});
