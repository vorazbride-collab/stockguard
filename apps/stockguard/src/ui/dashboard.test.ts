import { describe, expect, it } from 'vitest';
import { dashboardHtml } from './dashboard.js';

describe('dashboard', () => {
  it('renders the required monitor title and demo disclosure', () => {
    const html = dashboardHtml(true);
    expect(html).toContain('Shopify Inventory Health Monitor');
    expect(html).toContain('DEMO MODE');
    expect(html).toContain('Verified losses prevented');
    expect(html).toContain('.nav-svg{width:16px;height:16px;flex:0 0 16px;display:block}');
  });
});
