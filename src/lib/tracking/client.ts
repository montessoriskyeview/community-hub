/**
 * Low-level Google tag transport.
 *
 * Commands are queued on dataLayer even before gtag.js finishes loading,
 * matching the existing production bootstrap. Failures never throw into
 * the React tree.
 */

export interface ITrackingWindow extends Window {
  dataLayer: any[];
  gtag: (...args: any[]) => void;
}

export function getTrackingWindow(): ITrackingWindow | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window as unknown as ITrackingWindow;
}

export function installGtagStub(win: ITrackingWindow): void {
  win.dataLayer = win.dataLayer || [];
  if (typeof win.gtag !== 'function') {
    win.gtag = function gtag() {
      win.dataLayer.push(arguments);
    };
  }
}

/**
 * Send a gtag command. Returns false when the browser is unavailable
 * or the command cannot be queued. Consent Mode still decides whether
 * Google stores the hit; this function does not drop queued commands.
 */
export function sendGtagCommand(...args: unknown[]): boolean {
  try {
    const win = getTrackingWindow();
    if (!win) {
      return false;
    }
    installGtagStub(win);
    win.gtag(...args);
    return true;
  } catch {
    return false;
  }
}
