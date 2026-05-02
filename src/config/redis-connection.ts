import { Redis } from 'ioredis';
import config from './index';

export const redis = new Redis({
  host: config.redis.redis_url,
  port: Number(config.redis.redis_port),
  password: config.redis.redis_password || undefined,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
});
