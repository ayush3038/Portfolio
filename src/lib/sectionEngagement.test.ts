import { describe, expect, it } from 'vitest';
import {
  SectionEngagementTracker,
  selectActiveSection,
} from './sectionEngagement';
import type {
  SectionDwellPayload,
  SectionReachedPayload,
  SectionVisibilitySample,
} from './sectionEngagement';

function sample(
  id: SectionVisibilitySample['id'],
  sectionRatio: number,
  viewportShare: number,
  sectionHeight = 900,
  viewportHeight = 900,
): SectionVisibilitySample {
  return { id, sectionRatio, viewportShare, sectionHeight, viewportHeight };
}

describe('selectActiveSection', () => {
  it('picks only one section when multiple sections are partially visible', () => {
    const active = selectActiveSection(
      [
        sample('hero', 0.52, 0.45),
        sample('about', 0.55, 0.55),
      ],
      0.5,
    );
    expect(active).toBe('about');
  });

  it('supports tall sections on mobile viewports via viewportShare', () => {
    const active = selectActiveSection(
      [sample('projects', 0.31, 0.84, 2288, 844)],
      0.5,
    );
    expect(active).toBe('projects');
  });

  it('returns null when no section meets the threshold', () => {
    const active = selectActiveSection(
      [
        sample('hero', 0.3, 0.3),
        sample('about', 0.25, 0.25),
      ],
      0.5,
    );
    expect(active).toBeNull();
  });
});

describe('SectionEngagementTracker', () => {
  it('flushes dwell time on section change and tracks section reaches once', () => {
    const dwells: SectionDwellPayload[] = [];
    const reaches: SectionReachedPayload[] = [];

    const tracker = new SectionEngagementTracker({
      threshold: 0.5,
      minDwellMs: 250,
      sessionStartMs: 1000,
      onDwell: (d) => dwells.push(d),
      onReached: (r) => reaches.push(r),
    });

    tracker.updateVisibility([sample('hero', 0.9, 0.9)], 1000);
    expect(tracker.getActiveSectionId()).toBe('hero');
    expect(reaches).toHaveLength(1);
    expect(reaches[0]).toMatchObject({
      section_id: 'hero',
      time_to_reach_seconds: 0,
      sections_reached_count: 1,
    });

    // Transition to Projects at t = 7500ms (6.5s dwell on Hero)
    tracker.updateVisibility([sample('projects', 0.6, 0.8, 1800, 900)], 7500);
    expect(dwells).toHaveLength(1);
    expect(dwells[0]).toMatchObject({
      section_id: 'hero',
      section_name: 'Hero',
      duration_seconds: 6.5,
      flush_reason: 'section_change',
      visit_number: 1,
    });

    // Scroll back to Hero at t = 15500ms (8s dwell on Projects)
    tracker.updateVisibility([sample('hero', 0.9, 0.9)], 15500);
    expect(dwells).toHaveLength(2);
    expect(dwells[1]).toMatchObject({
      section_id: 'projects',
      section_name: 'Projects',
      duration_seconds: 8,
      flush_reason: 'section_change',
    });

    // Returning to Hero should NOT emit a second reached event
    expect(reaches).toHaveLength(2);

    // Pagehide at t = 18000ms (2.5s on Hero visit #2)
    tracker.handlePageHide(18000);
    expect(dwells).toHaveLength(3);
    expect(dwells[2]).toMatchObject({
      section_id: 'hero',
      duration_seconds: 2.5,
      visit_number: 2,
      flush_reason: 'pagehide',
    });
  });

  it('pauses on hidden tab, excludes hidden time, and prevents duplicate flush on pagehide', () => {
    const dwells: SectionDwellPayload[] = [];
    const tracker = new SectionEngagementTracker({
      sessionStartMs: 0,
      onDwell: (d) => dwells.push(d),
    });

    tracker.updateVisibility([sample('about', 0.8, 0.8)], 1000);

    // Tab becomes hidden at t = 6000ms -> 5s active
    tracker.handleVisibilityChange(true, 6000);
    expect(tracker.isTrackingTime()).toBe(false);
    expect(dwells).toHaveLength(1);
    expect(dwells[0]).toMatchObject({
      section_id: 'about',
      duration_seconds: 5,
      flush_reason: 'tab_hidden',
    });

    // User returns after 60 seconds hidden (t = 66000ms)
    tracker.handleVisibilityChange(false, 66000);
    expect(tracker.isTrackingTime()).toBe(true);

    // User leaves page at t = 70000ms -> only 4s counted
    tracker.handlePageHide(70000);
    expect(dwells).toHaveLength(2);
    expect(dwells[1]).toMatchObject({
      section_id: 'about',
      duration_seconds: 4,
      flush_reason: 'pagehide',
    });

    // Subsequent pagehide or visibilitychange must NOT duplicate
    tracker.handlePageHide(70500);
    tracker.handleVisibilityChange(true, 71000);
    expect(dwells).toHaveLength(2);
  });

  it('ignores transient scroll-through durations under minDwellMs', () => {
    const dwells: SectionDwellPayload[] = [];
    const tracker = new SectionEngagementTracker({
      minDwellMs: 250,
      sessionStartMs: 0,
      onDwell: (d) => dwells.push(d),
    });

    tracker.updateVisibility([sample('skills', 0.7, 0.7)], 1000);
    tracker.updateVisibility([sample('projects', 0.7, 0.7)], 1120); // 120ms
    expect(dwells).toHaveLength(0);
  });
});
