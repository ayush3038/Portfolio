import posthog from 'posthog-js';
import type { PostHog, PostHogConfig } from 'posthog-js';

export interface AnalyticsEnv {
  VITE_POSTHOG_PROJECT_TOKEN?: string;
  VITE_POSTHOG_HOST?: string;
  VITE_POSTHOG_ENABLE_DEV?: string;
  VITE_POSTHOG_REPLAY_SAMPLE_RATE?: string;
  PROD?: boolean;
  DEV?: boolean;
}

export interface ResolvedAnalyticsConfig {
  enabled: boolean;
  token: string;
  host: string;
  replaySampleRate: number;
  isDevOverride: boolean;
}

export function resolveAnalyticsConfig(
  env: AnalyticsEnv = import.meta.env,
): ResolvedAnalyticsConfig {
  const token = (env.VITE_POSTHOG_PROJECT_TOKEN ?? '').trim();
  const host = (env.VITE_POSTHOG_HOST ?? '').trim();
  const isProd = Boolean(env.PROD);
  const isDevOverride = env.VITE_POSTHOG_ENABLE_DEV === 'true';

  const rawRate = Number(env.VITE_POSTHOG_REPLAY_SAMPLE_RATE);
  const replaySampleRate =
    Number.isFinite(rawRate) && rawRate >= 0 && rawRate <= 1 ? rawRate : 1;

  const enabled = Boolean(token && host && (isProd || isDevOverride));

  return {
    enabled,
    token,
    host,
    replaySampleRate,
    isDevOverride,
  };
}

export function buildPostHogOptions(
  config: ResolvedAnalyticsConfig,
): Partial<PostHogConfig> {
  return {
    api_host: config.host,
    defaults: '2026-08-30',
    person_profiles: 'identified_only',
    capture_pageview: {
      path: true,
      search: true,
      hash: false,
    },
    capture_pageleave: 'if_capture_pageview',
    autocapture: true,
    capture_heatmaps: true,
    disable_scroll_properties: false,
    mask_personal_data_properties: true,
    session_recording: {
      maskAllInputs: true,
      maskInputOptions: {
        password: true,
        email: true,
        tel: true,
      },
      maskTextClass: 'ph-mask',
      blockClass: 'ph-no-capture',
      ignoreClass: 'ph-ignore-input',
      recordCrossOriginIframes: false,
      sampleRate: config.replaySampleRate,
    },
  };
}

let initializedClient: PostHog | null = null;
let initAttempted = false;

export function initAnalytics(
  env: AnalyticsEnv = import.meta.env,
): PostHog | null {
  if (initializedClient) return initializedClient;
  if (initAttempted) return null;
  initAttempted = true;

  const config = resolveAnalyticsConfig(env);
  if (!config.enabled) {
    return null;
  }

  try {
    posthog.init(config.token, buildPostHogOptions(config));
    initializedClient = posthog;
    return initializedClient;
  } catch {
    initializedClient = null;
    return null;
  }
}

export function isAnalyticsEnabled(): boolean {
  return initializedClient !== null;
}

export function capturePortfolioEvent(
  eventName: string,
  properties?: Record<string, string | number | boolean>,
): void {
  if (!initializedClient) return;
  try {
    initializedClient.capture(eventName, properties);
  } catch {
    // Analytics errors must never disrupt the portfolio UI
  }
}

export function resetAnalyticsForTesting(): void {
  initializedClient = null;
  initAttempted = false;
}
