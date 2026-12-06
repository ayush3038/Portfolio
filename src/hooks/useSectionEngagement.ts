import { useEffect } from 'react';
import { capturePortfolioEvent } from '../lib/analytics';
import { SectionEngagementTracker } from '../lib/sectionEngagement';
import type { SectionId, SectionVisibilitySample } from '../lib/sectionEngagement';
import { PORTFOLIO_SECTIONS } from '../lib/sections';

const VISIBILITY_THRESHOLDS = [
  0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.9, 1.0,
];

function measureSectionSample(el: HTMLElement): SectionVisibilitySample {
  const vh = window.innerHeight || document.documentElement.clientHeight || 1;
  const rect = el.getBoundingClientRect();
  const visibleTop = Math.max(0, rect.top);
  const visibleBottom = Math.min(vh, rect.bottom);
  const visibleHeight = Math.max(0, visibleBottom - visibleTop);
  const sectionHeight = Math.max(1, rect.height);

  return {
    id: el.id as SectionId,
    sectionRatio: visibleHeight / sectionHeight,
    viewportShare: visibleHeight / vh,
    sectionHeight,
    viewportHeight: vh,
  };
}

export function useSectionEngagement(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;

    const sectionElements = PORTFOLIO_SECTIONS.map((s) =>
      document.getElementById(s.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (sectionElements.length === 0) return;

    const tracker = new SectionEngagementTracker({
      threshold: 0.5,
      minDwellMs: 250,
      initiallyHidden: document.hidden,
      sessionStartMs: performance.timeOrigin ? Date.now() - performance.now() : Date.now(),
      onDwell: (payload) => {
        capturePortfolioEvent('portfolio_section_dwell', { ...payload });
      },
      onReached: (payload) => {
        capturePortfolioEvent('portfolio_section_reached', { ...payload });
      },
    });

    const evaluateAll = () => {
      const samples = sectionElements.map(measureSectionSample);
      tracker.updateVisibility(samples, Date.now());
    };

    const observer = new IntersectionObserver(
      () => {
        evaluateAll();
      },
      { threshold: VISIBILITY_THRESHOLDS },
    );

    sectionElements.forEach((el) => observer.observe(el));
    evaluateAll();

    const onVisibilityChange = () => {
      tracker.handleVisibilityChange(document.hidden, Date.now());
    };

    const onPageHide = () => {
      tracker.handlePageHide(Date.now());
    };

    window.addEventListener('resize', evaluateAll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      tracker.handlePageHide(Date.now());
      observer.disconnect();
      window.removeEventListener('resize', evaluateAll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [enabled]);
}
