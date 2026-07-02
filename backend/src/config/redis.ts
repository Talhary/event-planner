import Redis from 'ioredis';
import logger from '../utils/logger';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const redisConfig = {
  host: new URL(redisUrl).hostname || 'localhost',
  port: parseInt(new URL(redisUrl).port || '6379', 10),
  username: new URL(redisUrl).username || undefined,
  password: new URL(redisUrl).password || undefined,
};

export const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: null, // required for BullMQ
});

redis.on('connect', () => {
  logger.info('Redis connected successfully');
});

redis.on('error', (err) => {
  logger.error({ err }, 'Redis connection error');
});
