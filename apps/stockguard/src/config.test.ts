import { describe, expect, it } from 'vitest';
import { loadConfig } from './config.js';

describe('loadConfig', () => {
  it('loads safe development demo defaults', () => {
    expect(loadConfig({ NODE_ENV: 'development', PORT: '3001', DEMO_MODE: 'true' })).toMatchObject({
      nodeEnv: 'development', port: 3001, demoMode: true
    });
  });

  it('fails closed when demo mode is enabled in production', () => {
    expect(() => loadConfig({ NODE_ENV: 'production', PORT: '3000', DEMO_MODE: 'true' }))
      .toThrow('DEMO_MODE must be false in production');
  });

  it('requires both production persistence services', () => {
    expect(() => loadConfig({ NODE_ENV: 'production', PORT: '3000', DEMO_MODE: 'false', DATABASE_URL: 'postgres://localhost/db' }))
      .toThrow('REDIS_URL is required in production');
  });
});
