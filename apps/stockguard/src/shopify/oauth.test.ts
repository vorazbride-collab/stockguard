import { describe, expect, it, vi } from 'vitest';
import { buildInstallUrl, createOAuthState, exchangeCodeForToken, verifyOAuthState } from './oauth.js';

describe('Shopify OAuth utilities', () => {
  const shop = 'stockguard-test.myshopify.com';
  const options = { apiKey: 'key', apiSecret: 'secret', appUrl: 'https://stockguard.example.test/' };

  it('creates and verifies an expiring signed state', () => {
    const state = createOAuthState(shop, options.apiSecret, 1000);
    expect(verifyOAuthState(state, options.apiSecret, 2000).shop).toBe(shop);
    expect(() => verifyOAuthState(state, 'wrong', 2000)).toThrow('INVALID_OAUTH_STATE');
    expect(() => verifyOAuthState(state, options.apiSecret, 700_001)).toThrow('EXPIRED_OAUTH_STATE');
  });

  it('builds an install URL with state and callback', () => {
    const url = buildInstallUrl(shop, options, 'signed-state');
    expect(url).toContain(`https://${shop}/admin/oauth/authorize?`);
    expect(url).toContain('redirect_uri=https%3A%2F%2Fstockguard.example.test%2Fauth%2Fshopify%2Fcallback');
    expect(url).toContain('state=signed-state');
  });

  it('exchanges a code without exposing the secret in the URL', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ access_token: 'token', scope: 'read_products' }), { status: 200 }));
    const result = await exchangeCodeForToken(shop, 'code', options, fetchImpl);
    expect(result).toEqual({ accessToken: 'token', scope: 'read_products' });
    expect(fetchImpl).toHaveBeenCalledWith(`https://${shop}/admin/oauth/access_token`, expect.objectContaining({ method: 'POST' }));
  });
});
