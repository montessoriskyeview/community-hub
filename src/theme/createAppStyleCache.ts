import createCache from '@emotion/cache';

/**
 * Emotion cache for the site's styles. The pre-renderer and the browser use
 * the same key, so the browser adopts the styles already in the HTML.
 *
 * The key must not be "css". Material UI creates its own "css" cache on import,
 * and that cache moves pre-rendered "css" styles above main.css. Rules of equal
 * weight then resolve the other way, and some buttons lose their text color.
 */
export const createAppStyleCache = () => createCache({ key: 'sv' });
