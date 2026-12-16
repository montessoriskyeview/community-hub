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

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const scrollBehavior = (): ScrollBehavior =>
  prefersReducedMotion() ? 'auto' : 'smooth';

/** Scroll the page to the top. Smooth unless the user prefers reduced motion. */
export const scrollToPageTop = (): void => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: scrollBehavior(),
  });
};

/** Scroll a hash target into view, under the fixed header. */
export const scrollToHash = (hash: string): boolean => {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  if (!id || typeof document === 'undefined') {
    return false;
  }
  const target = document.getElementById(id);
  if (!target) {
    return false;
  }
  target.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
  return true;
};

/**
 * Programs is an in-page anchor. A second tap while that hash is already
 * current still needs to move the section up under the header.
 */
export const handleInPageHashClick =
  (path: string) =>
  (event: { preventDefault: () => void }): void => {
    if (typeof window === 'undefined') {
      return;
    }
    const hashIndex = path.indexOf('#');
    if (hashIndex === -1) {
      return;
    }
    const pathname = path.slice(0, hashIndex) || '/';
    const hash = path.slice(hashIndex);
    if (window.location.pathname !== pathname || window.location.hash !== hash) {
      return;
    }
    if (scrollToHash(hash)) {
      event.preventDefault();
    }
  };
