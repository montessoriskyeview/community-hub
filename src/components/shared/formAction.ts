import { TOUR_ROUTE } from '../../tour/copy';

/**
 * Location state set by form action buttons. FormActionScroll reads this
 * after navigation and scrolls the destination form to the top.
 */
export const formActionState = { scrollToForm: true } as const;

export type FormActionState = typeof formActionState;

/** Paths that should open at the top when reached from navigation, not only buttons. */
const formActionPaths = new Set<string>([TOUR_ROUTE]);

export const formActionStateForPath = (
  path: string
): FormActionState | undefined =>
  formActionPaths.has(path) ? formActionState : undefined;

export const isFormActionState = (state: unknown): state is FormActionState =>
  Boolean(
    state &&
      typeof state === 'object' &&
      (state as { scrollToForm?: unknown }).scrollToForm === true
  );

/** Scroll the page to the top. Smooth unless the user prefers reduced motion. */
export const scrollToPageTop = (): void => {
  const reduceMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.scrollTo({
    top: 0,
    left: 0,
    behavior: reduceMotion ? 'auto' : 'smooth',
  });
};
