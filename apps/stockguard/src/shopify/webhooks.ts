import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyShopifyWebhook(rawBody: string | Buffer, signature: string | undefined, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest('base64');
  const actual = Buffer.from(signature, 'utf8');
  const wanted = Buffer.from(expected, 'utf8');
  return actual.length === wanted.length && timingSafeEqual(actual, wanted);
}

export function webhookFingerprint(topic: string, webhookId: string | undefined, rawBody: string | Buffer): string {
  const bodyHash = createHmac('sha256', 'stockguard-fingerprint').update(rawBody).digest('hex');
  return `${topic}:${webhookId ?? 'missing'}:${bodyHash}`;
}
