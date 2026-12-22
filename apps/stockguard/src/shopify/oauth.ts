import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

export type ShopifyOAuthState = { shop: string; nonce: string; issuedAt: number };
export type ShopifyOAuthOptions = { apiKey: string; apiSecret: string; appUrl: string; scopes?: string };

export function validateShopDomain(shop: string): boolean {
  return /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/u.test(shop);
}

export function createOAuthState(shop: string, secret: string, now = Date.now()): string {
  if (!validateShopDomain(shop)) throw new Error('INVALID_SHOP_DOMAIN');
  const payload = Buffer.from(JSON.stringify({ shop, nonce: randomUUID(), issuedAt: now }), 'utf8').toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyOAuthState(value: string, secret: string, now = Date.now(), maxAgeMs = 10 * 60_000): ShopifyOAuthState {
  const [payload, signature] = value.split('.');
  if (!payload || !signature || !safeEqual(signature, sign(payload, secret))) throw new Error('INVALID_OAUTH_STATE');
  let state: unknown;
  try { state = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); } catch { throw new Error('INVALID_OAUTH_STATE'); }
  if (!state || typeof state !== 'object') throw new Error('INVALID_OAUTH_STATE');
  const candidate = state as Partial<ShopifyOAuthState>;
  if (typeof candidate.shop !== 'string' || !validateShopDomain(candidate.shop) || typeof candidate.nonce !== 'string' || typeof candidate.issuedAt !== 'number') throw new Error('INVALID_OAUTH_STATE');
  if (Math.abs(now - candidate.issuedAt) > maxAgeMs) throw new Error('EXPIRED_OAUTH_STATE');
  return candidate as ShopifyOAuthState;
}

export function buildInstallUrl(shop: string, options: ShopifyOAuthOptions, state: string): string {
  if (!validateShopDomain(shop)) throw new Error('INVALID_SHOP_DOMAIN');
  const redirectUri = `${options.appUrl.replace(/\/$/u, '')}/auth/shopify/callback`;
  const scopes = options.scopes ?? 'read_products,read_inventory,read_locations';
  const query = new URLSearchParams({ client_id: options.apiKey, scope: scopes, redirect_uri: redirectUri, state });
  return `https://${shop}/admin/oauth/authorize?${query.toString()}`;
}

export async function exchangeCodeForToken(shop: string, code: string, options: ShopifyOAuthOptions, fetchImpl: typeof fetch = fetch): Promise<{ accessToken: string; scope?: string }> {
  if (!validateShopDomain(shop)) throw new Error('INVALID_SHOP_DOMAIN');
  const response = await fetchImpl(`https://${shop}/admin/oauth/access_token`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_id: options.apiKey, client_secret: options.apiSecret, code }) });
  if (!response.ok) throw new Error(`SHOPIFY_TOKEN_EXCHANGE_FAILED_${response.status}`);
  const body = await response.json() as { access_token?: unknown; scope?: unknown };
  if (typeof body.access_token !== 'string' || !body.access_token) throw new Error('SHOPIFY_TOKEN_MISSING');
  return { accessToken: body.access_token, ...(typeof body.scope === 'string' ? { scope: body.scope } : {}) };
}

function sign(payload: string, secret: string): string { return createHmac('sha256', secret).update(payload).digest('base64url'); }
function safeEqual(left: string, right: string): boolean { const a = Buffer.from(left); const b = Buffer.from(right); return a.length === b.length && timingSafeEqual(a, b); }
