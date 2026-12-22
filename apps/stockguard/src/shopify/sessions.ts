import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import type { Pool } from 'pg';

function keyFromSecret(secret: string): Buffer { return createHash('sha256').update(secret, 'utf8').digest(); }

export function encryptShopifyToken(token: string, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyFromSecret(secret), iv);
  const ciphertext = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, ciphertext].map((part) => part.toString('base64url')).join('.');
}

export function decryptShopifyToken(value: string, secret: string): string {
  const [ivText, tagText, ciphertextText] = value.split('.');
  if (!ivText || !tagText || !ciphertextText) throw new Error('INVALID_ENCRYPTED_TOKEN');
  const decipher = createDecipheriv('aes-256-gcm', keyFromSecret(secret), Buffer.from(ivText, 'base64url'));
  decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextText, 'base64url')), decipher.final()]).toString('utf8');
}

export async function saveShopifySession(pool: Pool, shopDomain: string, accessToken: string, scope: string | undefined, encryptionSecret: string): Promise<string> {
  const encrypted = encryptShopifyToken(accessToken, encryptionSecret);
  const result = await pool.query<{ id: string }>(`
    insert into tenants (id, shop_domain) values (gen_random_uuid(), $1)
    on conflict (shop_domain) do update set revoked_at = null
    returning id
  `, [shopDomain]);
  const tenantId = result.rows[0]?.id;
  if (!tenantId) throw new Error('TENANT_PERSISTENCE_FAILED');
  await pool.query(`
    insert into shopify_sessions (tenant_id, shop_domain, encrypted_access_token, scope)
    values ($1::uuid, $2, $3, $4)
    on conflict (tenant_id) do update set encrypted_access_token=excluded.encrypted_access_token, scope=excluded.scope, updated_at=now()
  `, [tenantId, shopDomain, encrypted, scope ?? null]);
  return tenantId;
}
