import { describe, expect, it } from 'vitest';
import { decryptShopifyToken, encryptShopifyToken } from './sessions.js';

describe('encrypted Shopify sessions', () => {
  it('round trips without exposing the token', () => {
    const encrypted = encryptShopifyToken('shpat_secret_token', 'development-secret');
    expect(encrypted).not.toContain('shpat_secret_token');
    expect(decryptShopifyToken(encrypted, 'development-secret')).toBe('shpat_secret_token');
    expect(() => decryptShopifyToken(encrypted, 'wrong-secret')).toThrow();
  });
});
