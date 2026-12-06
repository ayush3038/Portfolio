import { describe, expect, it } from 'vitest';
import {
  getProfileSettings,
  resolvePerformanceProfile,
  stepDownProfile,
} from './performanceProfile';

describe('performanceProfile', () => {
  it('selects high profile for capable desktop hardware', () => {
    const profile = resolvePerformanceProfile({
      hardwareConcurrency: 8,
      deviceMemory: 8,
      saveData: false,
      isCoarsePointer: false,
      reducedMotion: false,
      isNarrowViewport: false,
    });
    expect(profile).toBe('high');
  });

  it('selects low profile for low-end mobile or data-saver mode', () => {
    expect(
      resolvePerformanceProfile({
        hardwareConcurrency: 4,
        deviceMemory: 2,
        saveData: false,
        isCoarsePointer: true,
        reducedMotion: false,
        isNarrowViewport: true,
      }),
    ).toBe('low');

    expect(
      resolvePerformanceProfile({
        hardwareConcurrency: 8,
        deviceMemory: 8,
        saveData: true,
        isCoarsePointer: false,
        reducedMotion: false,
        isNarrowViewport: false,
      }),
    ).toBe('low');
  });

  it('selects balanced profile for capable phones and mid-tier laptops', () => {
    expect(
      resolvePerformanceProfile({
        hardwareConcurrency: 8,
        deviceMemory: 6,
        saveData: false,
        isCoarsePointer: true,
        reducedMotion: false,
        isNarrowViewport: true,
      }),
    ).toBe('balanced');
  });

  it('disables pointer hover and expensive PMREM/clearcoat on low profile', () => {
    const settings = getProfileSettings('low', {
      isCoarsePointer: true,
      isNarrowViewport: true,
      reducedMotion: false,
    });
    expect(settings.shapeCount).toBe(5);
    expect(settings.maxDpr).toBe(1);
    expect(settings.targetFps).toBe(30);
    expect(settings.usePmremEnv).toBe(false);
    expect(settings.useClearcoat).toBe(false);
    expect(settings.enablePointerRepulsion).toBe(false);
    expect(settings.enableLetterHover).toBe(false);
  });

  it('steps down profiles gracefully', () => {
    expect(stepDownProfile('high')).toBe('balanced');
    expect(stepDownProfile('balanced')).toBe('low');
    expect(stepDownProfile('low')).toBe('low');
  });
});
