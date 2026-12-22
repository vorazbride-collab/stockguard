export type AppConfig = {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  demoMode: boolean;
  databaseUrl?: string;
  redisUrl?: string;
  shopifyApiKey?: string;
  shopifyApiSecret?: string;
  appUrl?: string;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const rawNodeEnv = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(rawNodeEnv)) {
    throw new Error('NODE_ENV must be development, test, or production');
  }
  const nodeEnv = rawNodeEnv as AppConfig['nodeEnv'];

  const port = Number(env.PORT ?? '3000');
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  const demoMode = (env.DEMO_MODE ?? 'false').toLowerCase() === 'true';
  if (nodeEnv === 'production' && demoMode) {
    throw new Error('DEMO_MODE must be false in production');
  }
  if (nodeEnv === 'production' && !env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required in production');
  }
  if (nodeEnv === 'production' && !env.REDIS_URL) {
    throw new Error('REDIS_URL is required in production');
  }

  return {
    nodeEnv,
    port,
    demoMode,
    ...(env.DATABASE_URL ? { databaseUrl: env.DATABASE_URL } : {})
    , ...(env.REDIS_URL ? { redisUrl: env.REDIS_URL } : {})
    , ...(env.SHOPIFY_API_KEY ? { shopifyApiKey: env.SHOPIFY_API_KEY } : {})
    , ...(env.SHOPIFY_API_SECRET ? { shopifyApiSecret: env.SHOPIFY_API_SECRET } : {})
    , ...(env.APP_URL ? { appUrl: env.APP_URL.replace(/\/$/u, '') } : {})
  };
}
