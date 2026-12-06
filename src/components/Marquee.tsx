import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

interface MarqueeProps {
  direction: 1 | -1;
  className?: string;
  style?: CSSProperties;
  ariaHidden?: boolean;
  children: ReactNode;
}

export function Marquee({
  direction,
  className,
  style,
  ariaHidden,
  children,
}: MarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [repeatCount, setRepeatCount] = useState(1);
  const repeatCountRef = useRef(1);

  const recalc = useCallback(() => {
    const el = containerRef.current;
    const tr = trackRef.current;
    if (!el || !tr) return;

    const currentCopies = Math.max(1, repeatCountRef.current);
    const singleWidth = tr.scrollWidth / currentCopies || 1;
    el.dataset.w = String(singleWidth);

    const targetWidth = window.innerWidth + singleWidth * 2;
    const needed = Math.min(9, Math.max(1, Math.ceil(targetWidth / singleWidth)));

    if (needed !== repeatCountRef.current) {
      repeatCountRef.current = needed;
      setRepeatCount(needed);
    }
  }, []);

  useLayoutEffect(() => {
    recalc();
  }, [recalc, repeatCount]);

  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) recalc();
    });
    window.addEventListener('resize', recalc);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', recalc);
    };
  }, [recalc]);

  const combinedClassName = className ? `${className} mq` : 'mq';

  return (
    <div
      ref={containerRef}
      className={combinedClassName}
      data-d={direction}
      aria-hidden={ariaHidden}
      style={style}
    >
      <div className="tr" ref={trackRef}>
        {Array.from({ length: repeatCount }, (_, index) => (
          <Fragment key={index}>{children}</Fragment>
        ))}
      </div>
    </div>
  );
}
