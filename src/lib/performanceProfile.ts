export type PerformanceProfile = 'high' | 'balanced' | 'low';

export interface DeviceCapabilities {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  saveData?: boolean;
  isCoarsePointer: boolean;
  reducedMotion: boolean;
  isNarrowViewport: boolean;
}

export interface ProfileSettings {
  profile: PerformanceProfile;
  shapeCount: number;
  maxDpr: number;
  targetFps: number;
  usePmremEnv: boolean;
  useClearcoat: boolean;
  useSimpleMaterial: boolean;
  geometryDetail: 'high' | 'medium' | 'low';
  enablePointerRepulsion: boolean;
  enableLetterHover: boolean;
  enablePortraitTilt: boolean;
}

export function detectDeviceCapabilities(): DeviceCapabilities {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  return {
    hardwareConcurrency:
      typeof nav.hardwareConcurrency === 'number'
        ? nav.hardwareConcurrency
        : undefined,
    deviceMemory:
      typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined,
    saveData: Boolean(nav.connection?.saveData),
    isCoarsePointer: window.matchMedia('(pointer: coarse)').matches,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    isNarrowViewport: window.innerWidth < 860,
  };
}

export function resolvePerformanceProfile(
  caps: DeviceCapabilities,
): PerformanceProfile {
  if (caps.saveData) {
    return 'low';
  }

  const lowMemory =
    caps.deviceMemory !== undefined && caps.deviceMemory <= 3;
  const veryLowMemory =
    caps.deviceMemory !== undefined && caps.deviceMemory <= 2;
  const lowCores =
    caps.hardwareConcurrency !== undefined && caps.hardwareConcurrency <= 4;
  const highCores =
    caps.hardwareConcurrency === undefined || caps.hardwareConcurrency >= 6;
  const highMemory =
    caps.deviceMemory === undefined || caps.deviceMemory >= 8;

  if (veryLowMemory || (lowMemory && lowCores)) {
    return 'low';
  }

  if (caps.isCoarsePointer && (lowCores || lowMemory)) {
    return 'low';
  }

  if (caps.isCoarsePointer || lowCores || lowMemory) {
    return 'balanced';
  }

  if (highCores && highMemory) {
    return 'high';
  }

  return 'balanced';
}

export function getProfileSettings(
  profile: PerformanceProfile,
  caps: Pick<DeviceCapabilities, 'isCoarsePointer' | 'isNarrowViewport' | 'reducedMotion'>,
): ProfileSettings {
  if (profile === 'low') {
    return {
      profile,
      shapeCount: 5,
      maxDpr: 1,
      targetFps: 30,
      usePmremEnv: false,
      useClearcoat: false,
      useSimpleMaterial: true,
      geometryDetail: 'low',
      enablePointerRepulsion: false,
      enableLetterHover: false,
      enablePortraitTilt: false,
    };
  }

  if (profile === 'balanced') {
    return {
      profile,
      shapeCount: caps.isNarrowViewport ? 8 : 10,
      maxDpr: caps.isNarrowViewport ? 1.25 : 1.5,
      targetFps: 45,
      usePmremEnv: false,
      useClearcoat: false,
      useSimpleMaterial: false,
      geometryDetail: 'medium',
      enablePointerRepulsion: !caps.isCoarsePointer && !caps.reducedMotion,
      enableLetterHover: !caps.isCoarsePointer && !caps.reducedMotion,
      enablePortraitTilt: !caps.isCoarsePointer && !caps.reducedMotion,
    };
  }

  return {
    profile,
    shapeCount: caps.isNarrowViewport ? 10 : 14,
    maxDpr: caps.isNarrowViewport ? 1.5 : 2,
    targetFps: 60,
    usePmremEnv: true,
    useClearcoat: true,
    useSimpleMaterial: false,
    geometryDetail: caps.isNarrowViewport ? 'medium' : 'high',
    enablePointerRepulsion: !caps.isCoarsePointer && !caps.reducedMotion,
    enableLetterHover: !caps.isCoarsePointer && !caps.reducedMotion,
    enablePortraitTilt: !caps.isCoarsePointer && !caps.reducedMotion,
  };
}

export function stepDownProfile(
  current: PerformanceProfile,
): PerformanceProfile {
  if (current === 'high') return 'balanced';
  return 'low';
}
