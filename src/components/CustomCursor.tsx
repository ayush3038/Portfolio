import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { ThreeMotionState } from '../hooks/useThreeBackground';

interface CustomCursorProps {
  motionRef: RefObject<ThreeMotionState>;
}

const INTERACTIVE_SELECTOR = 'a, button, .ch, .st span, .fc div, .ld, .eb, .vz, #ph, .stk em';

export function CustomCursor({ motionRef }: CustomCursorProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fineHoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const shouldEnable = () =>
      fineHoverQuery.matches &&
      !reducedMotionQuery.matches &&
      !motionRef.current.capabilities.isCoarsePointer;

    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!root || !dot || !ring || !labelEl) return;

    let enabled = shouldEnable();
    let visible = false;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    let currentLabel = '';

    const setBodyCursorClass = (active: boolean) => {
      document.documentElement.classList.toggle('has-custom-cursor', active);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const updateRingStep = () => {
      rafId = 0;
      if (!enabled || !visible) return;

      const dx = targetX - ringX;
      const dy = targetY - ringY;
      ringX += dx * 0.22;
      ringY += dy * 0.22;

      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        rafId = window.requestAnimationFrame(updateRingStep);
      } else {
        ringX = targetX;
        ringY = targetY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
    };

    const ensureLoop = () => {
      if (!rafId && enabled && visible) {
        rafId = window.requestAnimationFrame(updateRingStep);
      }
    };

    const updateHoverState = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;

      const labeledEl = target.closest<HTMLElement>('[data-cursor]');
      const interactiveEl = target.closest<HTMLElement>(INTERACTIVE_SELECTOR);
      const isAction = Boolean(target.closest('a, button'));
      const isCard = Boolean(target.closest('.vz, .fc div, .eb, .ld, .ch, .st span, #ph, .stk em'));

      const nextLabel = labeledEl?.dataset.cursor || '';
      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        labelEl.textContent = nextLabel;
      }

      root.classList.toggle('is-hover', Boolean(interactiveEl));
      root.classList.toggle('is-action', isAction);
      root.classList.toggle('is-card', isCard && !isAction);
      root.classList.toggle('is-label', Boolean(nextLabel));
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        if (visible) {
          visible = false;
          root.classList.remove('is-visible');
          setBodyCursorClass(false);
          stopLoop();
        }
        return;
      }

      enabled = shouldEnable();
      if (!enabled) {
        if (visible) {
          visible = false;
          root.classList.remove('is-visible');
          setBodyCursorClass(false);
          stopLoop();
        }
        return;
      }

      targetX = e.clientX;
      targetY = e.clientY;
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      root.classList.toggle('is-flip-x', targetX > window.innerWidth - 120);

      if (!visible) {
        visible = true;
        ringX = targetX;
        ringY = targetY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        root.classList.add('is-visible');
        setBodyCursorClass(true);
      }

      updateHoverState(e.target);
      ensureLoop();
    };

    const handlePointerDown = () => {
      if (!enabled || !visible) return;
      root.classList.add('is-down');
    };

    const handlePointerUp = () => {
      root.classList.remove('is-down');
    };

    const handlePointerLeave = () => {
      visible = false;
      root.classList.remove('is-visible', 'is-down', 'is-hover', 'is-action', 'is-card', 'is-label');
      setBodyCursorClass(false);
      stopLoop();
    };

    const handleCapabilityChange = () => {
      enabled = shouldEnable();
      if (!enabled) {
        handlePointerLeave();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    fineHoverQuery.addEventListener('change', handleCapabilityChange);
    reducedMotionQuery.addEventListener('change', handleCapabilityChange);

    return () => {
      stopLoop();
      setBodyCursorClass(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      fineHoverQuery.removeEventListener('change', handleCapabilityChange);
      reducedMotionQuery.removeEventListener('change', handleCapabilityChange);
    };
  }, [motionRef]);

  return (
    <div ref={rootRef} className="cc-root ph-no-capture" aria-hidden="true">
      <div ref={ringRef} className="cc-ring">
        <span className="cc-ring-shape" />
        <span ref={labelRef} className="cc-label mono" />
      </div>
      <div ref={dotRef} className="cc-dot">
        <svg viewBox="0 0 24 24" width="22" height="22">
          <path
            d="M3 2.5L19.5 11.2L11.6 13.6L8.4 21L3 2.5Z"
            fill="#111111"
            stroke="#efe9dc"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
