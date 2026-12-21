import { describe, expect, it } from 'vitest';
import { onboardingHtml, reportsHtml, settingsHtml } from './pages.js';

describe('merchant workflow pages', () => {
  it('renders onboarding, reports and settings controls', () => {
    expect(onboardingHtml(true)).toContain('Connect your inventory sources');
    expect(reportsHtml()).toContain('Verified losses prevented');
    expect(settingsHtml()).toContain('Save threshold');
  });
});
