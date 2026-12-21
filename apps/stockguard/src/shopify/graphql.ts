export type ShopifyGraphqlClientOptions = {
  shop: string;
  accessToken: string;
  apiVersion: string;
  fetchImpl?: typeof fetch;
  maxRetries?: number;
};

export type GraphqlResponse<T> = { data?: T; errors?: Array<{ message: string }> };

export class ShopifyGraphqlClient {
  private readonly fetchImpl: typeof fetch;
  private readonly maxRetries: number;

  constructor(private readonly options: ShopifyGraphqlClientOptions) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.maxRetries = options.maxRetries ?? 3;
  }

  async query<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
    if (!this.options.shop.endsWith('.myshopify.com')) throw new Error('Invalid Shopify shop domain');
    const endpoint = `https://${this.options.shop}/admin/api/${this.options.apiVersion}/graphql.json`;
    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      const response = await this.fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-shopify-access-token': this.options.accessToken },
        body: JSON.stringify({ query, variables })
      });
      if (response.ok) {
        const body = await response.json() as GraphqlResponse<T>;
        if (body.errors?.length) throw new Error(`Shopify GraphQL: ${body.errors.map((e) => e.message).join('; ')}`);
        if (body.data === undefined) throw new Error('Shopify GraphQL response did not contain data');
        return body.data;
      }
      if (response.status !== 429 && response.status < 500) throw new Error(`Shopify API request failed with HTTP ${response.status}`);
      if (attempt === this.maxRetries) throw new Error(`Shopify API request failed after ${this.maxRetries + 1} attempts`);
      const retryAfter = Number(response.headers.get('retry-after') ?? '0');
      await new Promise((resolve) => setTimeout(resolve, retryAfter > 0 ? retryAfter * 1000 : 2 ** attempt * 100));
    }
    throw new Error('Unreachable retry state');
  }
}
