import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockInit, mockCapture } = vi.hoisted(() => ({
  mockInit: vi.fn(),
  mockCapture: vi.fn(),
}));

vi.mock('posthog-js', () => ({
  default: {
    init: mockInit,
    capture: mockCapture,
  },
}));

import {
  capturePortfolioEvent,
  initAnalytics,
  isAnalyticsEnabled,
  resetAnalyticsForTesting,
  resolveAnalyticsConfig,
} from './analytics';

describe('analytics configuration and initialization', () => {
  beforeEach(() => {
    resetAnalyticsForTesting();
    mockInit.mockReset();
    mockCapture.mockReset();
  });

  it('disables analytics when token or host is missing', () => {
    expect(
      resolveAnalyticsConfig({
        VITE_POSTHOG_PROJECT_TOKEN: '',
        VITE_POSTHOG_HOST: 'https://us.i.posthog.com',
        PROD: true,
      }).enabled,
    ).toBe(false);

    expect(
      resolveAnalyticsConfig({
        VITE_POSTHOG_PROJECT_TOKEN: 'phc_test_123',
        VITE_POSTHOG_HOST: '',
        PROD: true,
      }).enabled,
    ).toBe(false);
  });

  it('disables analytics in local development unless explicitly enabled', () => {
    const devDefault = resolveAnalyticsConfig({
      VITE_POSTHOG_PROJECT_TOKEN: 'phc_test_123',
      VITE_POSTHOG_HOST: 'https://us.i.posthog.com',
      PROD: false,
      DEV: true,
    });
    expect(devDefault.enabled).toBe(false);

    const devEnabled = resolveAnalyticsConfig({
      VITE_POSTHOG_PROJECT_TOKEN: 'phc_test_123',
      VITE_POSTHOG_HOST: 'https://us.i.posthog.com',
      VITE_POSTHOG_ENABLE_DEV: 'true',
      PROD: false,
      DEV: true,
    });
    expect(devEnabled.enabled).toBe(true);
  });

  it('does not initialize PostHog or emit events when disabled', () => {
    const client = initAnalytics({
      VITE_POSTHOG_PROJECT_TOKEN: '',
      VITE_POSTHOG_HOST: '',
      PROD: true,
    });

    expect(client).toBeNull();
    expect(isAnalyticsEnabled()).toBe(false);
    expect(mockInit).not.toHaveBeenCalled();

    capturePortfolioEvent('portfolio_section_dwell', { section_id: 'hero' });
    expect(mockCapture).not.toHaveBeenCalled();
  });

  it('initializes PostHog with privacy-conscious defaults in production', () => {
    const client = initAnalytics({
      VITE_POSTHOG_PROJECT_TOKEN: 'phc_test_token',
      VITE_POSTHOG_HOST: 'https://us.i.posthog.com',
      VITE_POSTHOG_REPLAY_SAMPLE_RATE: '0.5',
      PROD: true,
    });

    expect(client).not.toBeNull();
    expect(isAnalyticsEnabled()).toBe(true);
    expect(mockInit).toHaveBeenCalledTimes(1);

    const [token, options] = mockInit.mock.calls[0];
    expect(token).toBe('phc_test_token');
    expect(options).toMatchObject({
      api_host: 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      autocapture: true,
      capture_heatmaps: true,
      mask_personal_data_properties: true,
      capture_pageview: { path: true, search: true, hash: false },
      session_recording: {
        maskAllInputs: true,
        sampleRate: 0.5,
      },
    });

    capturePortfolioEvent('portfolio_section_dwell', {
      section_id: 'projects',
      duration_seconds: 12,
    });
    expect(mockCapture).toHaveBeenCalledWith('portfolio_section_dwell', {
      section_id: 'projects',
      duration_seconds: 12,
    });
  });

  it('fails gracefully without crashing if PostHog throws', () => {
    mockInit.mockImplementation(() => {
      throw new Error('Blocked by adblocker');
    });

    const client = initAnalytics({
      VITE_POSTHOG_PROJECT_TOKEN: 'phc_test_token',
      VITE_POSTHOG_HOST: 'https://us.i.posthog.com',
      PROD: true,
    });

    expect(client).toBeNull();
    expect(isAnalyticsEnabled()).toBe(false);
  });
});
