import { PORTFOLIO_SECTIONS } from './sections';
import type { SectionMeta } from './sections';

export type SectionId = SectionMeta['id'];

export type DwellFlushReason =
  | 'section_change'
  | 'viewport_exit'
  | 'tab_hidden'
  | 'pagehide';

export interface SectionVisibilitySample {
  id: SectionId;
  sectionRatio: number;
  viewportShare: number;
  sectionHeight: number;
  viewportHeight: number;
}

export interface SectionDwellPayload {
  section_id: SectionId;
  section_name: string;
  section_index: number;
  duration_seconds: number;
  duration_ms: number;
  visibility_threshold: number;
  visit_number: number;
  time_since_session_start_seconds: number;
  flush_reason: DwellFlushReason;
}

export interface SectionReachedPayload {
  section_id: SectionId;
  section_name: string;
  section_index: number;
  time_to_reach_seconds: number;
  sections_reached_count: number;
}

export interface TrackerOptions {
  threshold?: number;
  minDwellMs?: number;
  initiallyHidden?: boolean;
  sessionStartMs?: number;
  onDwell: (payload: SectionDwellPayload) => void;
  onReached?: (payload: SectionReachedPayload) => void;
}

const SECTION_INDEX_MAP = new Map<SectionId, { meta: SectionMeta; index: number }>(
  PORTFOLIO_SECTIONS.map((meta, index) => [meta.id, { meta, index }]),
);

export function selectActiveSection(
  samples: SectionVisibilitySample[],
  threshold: number,
): SectionId | null {
  let best: SectionVisibilitySample | null = null;

  for (const sample of samples) {
    const isTallSection = sample.sectionHeight > sample.viewportHeight;
    const meetsThreshold =
      sample.sectionRatio >= threshold ||
      (isTallSection && sample.viewportShare >= threshold);

    if (!meetsThreshold) continue;

    if (
      !best ||
      sample.viewportShare > best.viewportShare ||
      (sample.viewportShare === best.viewportShare &&
        sample.sectionRatio > best.sectionRatio)
    ) {
      best = sample;
    }
  }

  return best ? best.id : null;
}

export class SectionEngagementTracker {
  private readonly threshold: number;
  private readonly minDwellMs: number;
  private readonly sessionStartMs: number;
  private readonly onDwell: (payload: SectionDwellPayload) => void;
  private readonly onReached?: (payload: SectionReachedPayload) => void;

  private activeSectionId: SectionId | null = null;
  private activeStartedAtMs: number | null = null;
  private isPageVisible: boolean;
  private readonly reachedSections = new Set<SectionId>();
  private readonly visitCounts = new Map<SectionId, number>();

  constructor(options: TrackerOptions) {
    this.threshold = options.threshold ?? 0.5;
    this.minDwellMs = options.minDwellMs ?? 250;
    this.sessionStartMs = options.sessionStartMs ?? Date.now();
    this.isPageVisible = !(options.initiallyHidden ?? false);
    this.onDwell = options.onDwell;
    this.onReached = options.onReached;
  }

  public getActiveSectionId(): SectionId | null {
    return this.activeSectionId;
  }

  public isTrackingTime(): boolean {
    return this.activeSectionId !== null && this.activeStartedAtMs !== null;
  }

  public updateVisibility(
    samples: SectionVisibilitySample[],
    nowMs: number = Date.now(),
  ): void {
    const nextSectionId = selectActiveSection(samples, this.threshold);
    if (nextSectionId === this.activeSectionId) {
      return;
    }

    if (this.activeSectionId !== null) {
      this.flushActive(
        nowMs,
        nextSectionId === null ? 'viewport_exit' : 'section_change',
      );
    }

    this.activeSectionId = nextSectionId;

    if (nextSectionId !== null) {
      const nextCount = (this.visitCounts.get(nextSectionId) ?? 0) + 1;
      this.visitCounts.set(nextSectionId, nextCount);

      if (!this.reachedSections.has(nextSectionId)) {
        this.reachedSections.add(nextSectionId);
        const info = SECTION_INDEX_MAP.get(nextSectionId);
        if (info && this.onReached) {
          this.onReached({
            section_id: info.meta.id,
            section_name: info.meta.sectionName,
            section_index: info.index,
            time_to_reach_seconds: Number(
              (Math.max(0, nowMs - this.sessionStartMs) / 1000).toFixed(2),
            ),
            sections_reached_count: this.reachedSections.size,
          });
        }
      }

      if (this.isPageVisible) {
        this.activeStartedAtMs = nowMs;
      }
    }
  }

  public handleVisibilityChange(
    hidden: boolean,
    nowMs: number = Date.now(),
  ): void {
    if (hidden) {
      this.isPageVisible = false;
      this.flushActive(nowMs, 'tab_hidden');
      return;
    }

    this.isPageVisible = true;
    if (this.activeSectionId !== null && this.activeStartedAtMs === null) {
      this.activeStartedAtMs = nowMs;
    }
  }

  public handlePageHide(nowMs: number = Date.now()): void {
    this.flushActive(nowMs, 'pagehide');
  }

  private flushActive(nowMs: number, reason: DwellFlushReason): void {
    if (this.activeSectionId === null || this.activeStartedAtMs === null) {
      return;
    }

    const elapsedMs = Math.max(0, nowMs - this.activeStartedAtMs);
    this.activeStartedAtMs = null;

    if (elapsedMs < this.minDwellMs) {
      return;
    }

    const info = SECTION_INDEX_MAP.get(this.activeSectionId);
    if (!info) return;

    this.onDwell({
      section_id: info.meta.id,
      section_name: info.meta.sectionName,
      section_index: info.index,
      duration_seconds: Number((elapsedMs / 1000).toFixed(2)),
      duration_ms: Math.round(elapsedMs),
      visibility_threshold: this.threshold,
      visit_number: this.visitCounts.get(info.meta.id) ?? 1,
      time_since_session_start_seconds: Number(
        (Math.max(0, nowMs - this.sessionStartMs) / 1000).toFixed(2),
      ),
      flush_reason: reason,
    });
  }
}
