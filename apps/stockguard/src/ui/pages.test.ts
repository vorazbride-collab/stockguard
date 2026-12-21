import { describe, expect, it } from 'vitest';
import { integrationsHtml, onboardingHtml, reportsHtml, settingsHtml } from './pages.js';

describe('merchant workflow pages', () => {
  it('renders onboarding, reports and settings controls', () => {
    expect(onboardingHtml(true)).toContain('Complete your setup');
    expect(reportsHtml()).toContain('Verified losses prevented');
    expect(settingsHtml()).toContain('Save threshold');
    expect(integrationsHtml()).toContain('Inventory connection center');
    expect(integrationsHtml()).toContain('Requires authorization');
  });
});
