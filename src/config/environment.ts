import { cleanEnv, str, num, bool } from 'envalid';

export const env = cleanEnv(process.env, {
  NODE_ENV: str({ choices: ['development', 'production', 'test'], default: 'development' }),
  PORT: num({ default: 3000 }),
  LOG_LEVEL: str({ choices: ['error', 'warn', 'info', 'debug'], default: 'info' }),
  
  // Rate limiting
  RATE_LIMIT_WINDOW_MS: num({ default: 15 * 60 * 1000 }), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: num({ default: 100 }),
  
  // API Configuration
  API_VERSION: str({ default: 'v1' }),
  MAX_REQUEST_SIZE: str({ default: '1mb' }),
  
  // CORS
  CORS_ORIGIN: str({ default: '*' }),
  
  // Health check
  HEALTH_CHECK_INTERVAL: num({ default: 30000 }), // 30 seconds
});

export const config = {
  server: {
    port: env.PORT || 3000,
    nodeEnv: env.NODE_ENV,
    isDevelopment: env.NODE_ENV === 'development',
    isProduction: env.NODE_ENV === 'production',
    isTest: env.NODE_ENV === 'test'
  },
  
  logging: {
    level: env.LOG_LEVEL
  },
  
  rateLimit: {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS
  },
  
  api: {
    version: env.API_VERSION,
    maxRequestSize: env.MAX_REQUEST_SIZE,
    corsOrigin: env.CORS_ORIGIN
  },
  
  monitoring: {
    healthCheckInterval: env.HEALTH_CHECK_INTERVAL
  }
};