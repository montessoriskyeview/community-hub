import React from 'react';
import ReactDOM from 'react-dom/client';
import { CacheProvider } from '@emotion/react';
import App from './App';
import { normalizePathname } from './components/shared/SEO';
import reportWebVitals from './reportWebVitals';
import { findPage, preloadPage } from './routes/pages';
import { applySeasonalPalette } from './theme/applySeasonalPalette';
import { createAppStyleCache } from './theme/createAppStyleCache';
import { isPaletteId, PaletteId } from './theme/palettes';
import './styles/theme.css';
import './components/ui/ui.css';
import './index.css';

applySeasonalPalette();

const container = document.getElementById('root') as HTMLElement;
const styleCache = createAppStyleCache();
const pathname = normalizePathname(window.location.pathname);

/**
 * True when #root holds this URL's own HTML from scripts/prerender.js.
 * 404.html answers any unknown URL, including a blog slug that does not
 * exist, so the path is compared instead of assumed.
 */
const isPrerendered = (): boolean => {
  const { prerendered } = container.dataset;
  if (prerendered === '404') {
    return findPage(pathname).path === '*';
  }
  return prerendered === pathname;
};

const renderApp = (initialPaletteId?: PaletteId) => (
  <React.StrictMode>
    <CacheProvider value={styleCache}>
      <App initialPaletteId={initialPaletteId} />
    </CacheProvider>
  </React.StrictMode>
);

const start = async () => {
  if (!isPrerendered()) {
    ReactDOM.createRoot(container).render(renderApp());
    return;
  }

  // The page's code has to be in memory before hydration. Without it the page
  // would suspend, and React would discard the HTML it was given. If the chunk
  // fails to load, the visitor still has readable HTML with working links.
  await preloadPage(pathname);

  const { palette } = container.dataset;
  ReactDOM.hydrateRoot(container, renderApp(isPaletteId(palette) ? palette : undefined));
};

start();

reportWebVitals();
