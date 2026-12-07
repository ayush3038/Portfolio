import { useEffect } from 'react';
import type { RefObject } from 'react';
import type { ThreeMotionState } from './useThreeBackground';

export function useScrollAnimations(
  motionRef: RefObject<ThreeMotionState>,
  threeRenderRef: RefObject<((ts: number) => void) | null>,
  onActiveSectionChange: (index: number) => void,
) {
  useEffect(() => {
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;

    // 1. Scroll reveal observer (.rv, h2)
    const revealElements = Array.from(document.querySelectorAll<HTMLElement>('.rv, h2'));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    revealElements.forEach((el) => revealObserver.observe(el));

    // 2. Visible-only marquee tracking so off-screen marquees skip per-frame DOM writes
    const marqueeList = Array.from(document.querySelectorAll<HTMLElement>('.mq')).map(
      (el) => ({
        el,
        tr: el.firstElementChild as HTMLElement | null,
        d: Number(el.dataset.d || 1),
        o: 0,
        visible: false,
        hovered: false,
      }),
    );
    const marqueeMap = new Map(marqueeList.map((m) => [m.el, m]));
    const marqueeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const item = marqueeMap.get(entry.target as HTMLElement);
          if (item) item.visible = entry.isIntersecting;
        });
      },
      { rootMargin: '200px 0px' },
    );
    const marqueeHoverCleanups: Array<() => void> = [];
    marqueeList.forEach((m) => {
      marqueeObserver.observe(m.el);
      if (m.el.closest('.sr')) {
        const onEnter = () => {
          m.hovered = true;
        };
        const onLeave = () => {
          m.hovered = false;
        };
        m.el.addEventListener('pointerenter', onEnter);
        m.el.addEventListener('pointerleave', onLeave);
        marqueeHoverCleanups.push(() => {
          m.el.removeEventListener('pointerenter', onEnter);
          m.el.removeEventListener('pointerleave', onLeave);
        });
      }
    });

    // 3. Cache section offsets and hero letter centers to avoid per-frame layout reads
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section'));
    const heroLetters = Array.from(document.querySelectorAll<HTMLElement>('#nm i'));
    const parallaxEls = Array.from(document.querySelectorAll<HTMLElement>('[data-s]'));
    const projectCards = Array.from(document.querySelectorAll<HTMLElement>('.pj'));
    const portrait = document.getElementById('ph');

    let sectionTops: number[] = [];
    let letterCenters: Array<{ el: HTMLElement; cx: number; cy: number }> = [];

    const measureLayout = () => {
      sectionTops = sections.map((sec) => sec.offsetTop);
      const scrollYNow = window.scrollY;
      letterCenters = heroLetters.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          el,
          cx: r.left + r.width / 2,
          cy: r.top + scrollYNow + r.height / 2,
        };
      });
    };

    measureLayout();
    let fontsCancelled = false;
    document.fonts?.ready.then(() => {
      if (!fontsCancelled) measureLayout();
    });

    const resizeObserver = new ResizeObserver(() => {
      measureLayout();
    });
    const mainEl = document.querySelector('main');
    if (mainEl) resizeObserver.observe(mainEl);

    // 4. Pointer handling (only active for fine pointers when profile allows)
    let mx = 0;
    let my = 0;
    let px = -999;
    let py = -999;
    let tx = 0;
    let ty = 0;
    let rx = 0;
    let ry = 0;
    let pointerDirty = false;
    let lettersReset = true;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      px = e.clientX;
      py = e.clientY;
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = -((e.clientY / window.innerHeight) * 2 - 1);
      tx = mx * 10;
      ty = my * 8;
      motionRef.current.mx = mx;
      motionRef.current.my = my;
      pointerDirty = true;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const resetHeroLetters = () => {
      if (lettersReset) return;
      lettersReset = true;
      heroLetters.forEach((letter) => {
        letter.style.transform = '';
        letter.style.color = '';
      });
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        resetHeroLetters();
        if (portrait) {
          portrait.style.setProperty('--rx', '0deg');
          portrait.style.setProperty('--ry', '0deg');
        }
      }
    };
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

    // 5. Single unified requestAnimationFrame loop
    let ly = window.scrollY;
    let vel = 0;
    let lastReportedSec = -1;
    let lastProcessedScrollY = -1;
    let rafId = 0;

    const tick = (ts: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;

      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const y = window.scrollY;
      const scrollDelta = y - ly;
      vel += (scrollDelta - vel) * 0.12;
      ly = y;
      const v = Math.max(-50, Math.min(50, vel));
      const { settings } = motionRef.current;

      // Active section check using cached offsets
      let sec = 0;
      const mid = y + vh * 0.5;
      for (let i = 0; i < sectionTops.length; i++) {
        if (mid >= sectionTops[i]) {
          sec = i;
        }
      }

      motionRef.current.sec = sec;
      motionRef.current.vel = vel;

      if (sec !== lastReportedSec) {
        lastReportedSec = sec;
        onActiveSectionChange(sec);
      }

      // Animate visible marquees only (slow down skills row smoothly when hovered)
      marqueeList.forEach((m) => {
        if (!m.tr || !m.visible) return;
        const w = Number(m.el.dataset.w) || 1;
        if (!reducedMotion) {
          const speedScale = m.hovered ? 0.12 : 1;
          m.o += m.d * (0.8 + Math.abs(v) * 0.3) * speedScale;
        }
        const x = -(((m.o % w) + w) % w);
        m.tr.style.transform = `translate3d(${x}px,0,0)`;
      });

      // Hero letter hover only on fine pointer inside hero when pointer moved or scrolled
      if (settings.enableLetterHover && !reducedMotion && y < vh) {
        if (pointerDirty || Math.abs(scrollDelta) > 0.1) {
          lettersReset = false;
          letterCenters.forEach(({ el, cx, cy }) => {
            const screenY = cy - y;
            const d = Math.hypot(px - cx, py - screenY);
            const p = Math.max(0, 1 - d / 230);
            el.style.transform = p
              ? `translateY(${-p * 22}px) rotate(${p * -7}deg) scale(${1 + p * 0.14})`
              : '';
            el.style.color = p > 0.45 ? 'var(--blue)' : '';
          });
          pointerDirty = false;
        }
      } else {
        resetHeroLetters();
      }

      // Portrait tilt (fine pointer only)
      if (portrait && settings.enablePortraitTilt && !reducedMotion) {
        const drx = ty - rx;
        const dry = tx - ry;
        if (Math.abs(drx) > 0.01 || Math.abs(dry) > 0.01) {
          rx += drx * 0.08;
          ry += dry * 0.08;
          portrait.style.setProperty('--rx', `${-rx}deg`);
          portrait.style.setProperty('--ry', `${ry}deg`);
        }
      }

      // Batch DOM reads before writes for parallax & sticky cards when scroll changed
      if (y !== lastProcessedScrollY || Math.abs(vel) > 0.05) {
        lastProcessedScrollY = y;

        const parallaxReads = parallaxEls.map((el) => {
          const r = el.getBoundingClientRect();
          const s = Number(el.dataset.s || 0);
          return { el, offset: -(r.top + r.height / 2 - vh / 2) * s };
        });

        const stickyTops =
          vw > 900 ? projectCards.map((c) => c.getBoundingClientRect().top) : [];

        parallaxReads.forEach(({ el, offset }) => {
          el.style.transform = `translate3d(0,${offset}px,0)`;
        });

        projectCards.forEach((card, i) => {
          if (vw <= 900 || i + 1 >= projectCards.length) {
            if (card.style.transform) card.style.transform = '';
            return;
          }
          const k = Math.max(
            0,
            Math.min(1, 1 - (stickyTops[i + 1] - stickyTops[i]) / (vh * 0.8)),
          );
          card.style.transform = `scale(${1 - 0.06 * k}) rotate(${-k * 1.5}deg)`;
        });
      }

      // Drive Three.js from the same single requestAnimationFrame
      threeRenderRef.current?.(ts);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      fontsCancelled = true;
      window.cancelAnimationFrame(rafId);
      revealObserver.disconnect();
      marqueeObserver.disconnect();
      marqueeHoverCleanups.forEach((fn) => fn());
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
    };
  }, [motionRef, threeRenderRef, onActiveSectionChange]);
}
