import { ReactNode, useEffect, useId, useRef, useState } from 'react';
import styles from './horizontal-scroll.module.css';

interface IHorizontalScrollProps {
  children: ReactNode;
}

/**
 * Wide comparison tables stay on one row. The hint, edge fade, scrollbar,
 * and button show that the row continues sideways.
 */
export const HorizontalScroll = ({ children }: IHorizontalScrollProps) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const [overflows, setOverflows] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) {
      return undefined;
    }

    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setOverflows(max > 8);
      setAtEnd(max > 8 && el.scrollLeft >= max - 8);
    };

    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const atTableEnd = overflows && atEnd;

  const scrollTable = () => {
    const el = scrollerRef.current;
    if (!el) {
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = reduce ? 'auto' : 'smooth';
    if (atTableEnd) {
      el.scrollTo({ left: 0, behavior });
      return;
    }
    el.scrollBy({
      left: Math.max(220, Math.round(el.clientWidth * 0.7)),
      behavior,
    });
  };

  return (
    <div className={styles['scroll-frame']}>
      <div className={styles['scroll-toolbar']}>
        <p id={hintId} className={styles['scroll-hint']}>
          <span aria-hidden="true">↔ </span>
          Scroll sideways to see Part-time, Full-time, and Drop-in.
        </p>
        <button type="button" className={styles['scroll-more']} onClick={scrollTable}>
          <span className={styles['scroll-more-label']}>{atTableEnd ? 'Back' : 'Scroll the table'}</span>
          <span className={`${styles['scroll-more-label']} ${styles['scroll-more-label-reserve']}`} aria-hidden="true">
            Scroll the table
          </span>
        </button>
      </div>
      <div className={styles['scroll-viewport']}>
        <div
          ref={scrollerRef}
          className={styles['scroll-region']}
          tabIndex={0}
          role="region"
          aria-labelledby={hintId}
        >
          <div className={styles['scroll-wide']}>{children}</div>
        </div>
        {overflows && !atEnd && <div className={styles['scroll-fade']} aria-hidden="true" />}
      </div>
    </div>
  );
};
