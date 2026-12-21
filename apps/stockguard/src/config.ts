export type AppConfig = {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  demoMode: boolean;
  databaseUrl?: string;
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

  return {
    nodeEnv,
    port,
    demoMode,
    ...(env.DATABASE_URL ? { databaseUrl: env.DATABASE_URL } : {})
  };
}
