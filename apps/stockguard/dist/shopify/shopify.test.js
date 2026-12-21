import { describe, expect, it, vi } from 'vitest';
import { ShopifyGraphqlClient } from './graphql.js';
import { verifyShopifyWebhook, webhookFingerprint } from './webhooks.js';
describe('Shopify boundaries', () => {
    it('rejects malformed shop domains before making a request', async () => {
        const fetchImpl = vi.fn();
        await expect(new ShopifyGraphqlClient({ shop: 'evil.example', accessToken: 'secret', apiVersion: '2026-01', fetchImpl }).query('{ shop { id } }')).rejects.toThrow('Invalid Shopify shop domain');
        expect(fetchImpl).not.toHaveBeenCalled();
    });
    it('retries throttled GraphQL requests', async () => {
        const fetchImpl = vi.fn()
            .mockResolvedValueOnce(new Response('', { status: 429 }))
            .mockResolvedValueOnce(new Response(JSON.stringify({ data: { shop: { id: 'gid://shopify/Shop/1' } } }), { status: 200 }));
        const client = new ShopifyGraphqlClient({ shop: 'demo.myshopify.com', accessToken: 'secret', apiVersion: '2026-01', fetchImpl, maxRetries: 1 });
        await expect(client.query('{ shop { id } }')).resolves.toEqual({ shop: { id: 'gid://shopify/Shop/1' } });
        expect(fetchImpl).toHaveBeenCalledTimes(2);
    });
    it('validates HMAC and produces a durable deduplication fingerprint', () => {
        const body = '{"id":1}';
        const signature = 'kT0u8m4d0xN5a2uB1o2vYc7j8LrQ0RzE2x2Z7Y5hN9Q=';
        expect(verifyShopifyWebhook(body, signature, 'secret')).toBe(false);
        expect(webhookFingerprint('app/uninstalled', 'wh-1', body)).toMatch(/^app\/uninstalled:wh-1:[a-f0-9]{64}$/);
    });
});
