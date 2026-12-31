/**
 * Build-time entry for scripts/prerender.js. It runs in Node and is never part
 * of the browser bundle.
 */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { CacheProvider } from '@emotion/react';
import createEmotionServer from '@emotion/server/create-instance';
import { HelmetProvider, HelmetServerState } from 'react-helmet-async';
import { StaticRouter } from 'react-router-dom/server';
import { AppContent } from './App';
import { RouteSEO } from './components/shared/RouteSEO';
import { PRIVATE_ROUTES, PUBLIC_ROUTES, SITEMAP_FILES } from './config/siteRoutes';
import { blogPosts } from './data/blogPosts';
import { chunkNameFor, preloadPage } from './routes/pages';
import { createAppStyleCache } from './theme/createAppStyleCache';
import { getPaletteIdForDate } from './theme/palettes';

export { SITE_ORIGIN } from './components/shared/SEO';

interface IPageToRender {
  path: string;
  /** `shell` pages get their own head tags and an empty root. */
  mode: 'full' | 'shell';
}

interface IRenderedPage {
  head: string;
  styles: string;
  body: string;
  palette: string;
  chunkName: string | null;
}

/** No route matches this path, so it renders the error page for 404.html. */
export const NOT_FOUND_PATH = '/404';

export const pagesToRender = (): IPageToRender[] => [
  ...PUBLIC_ROUTES.map(({ path }) => ({ path, mode: 'full' as const })),
  ...blogPosts.map(({ slug }) => ({ path: `/blog/${slug}`, mode: 'full' as const })),
  { path: NOT_FOUND_PATH, mode: 'full' },
  ...PRIVATE_ROUTES.map(({ path }) => ({ path, mode: 'shell' as const })),
];

export const sitemapEntries = () => [
  ...PUBLIC_ROUTES.flatMap(({ path, sitemap }) => (sitemap ? [{ path, ...sitemap }] : [])),
  ...SITEMAP_FILES.map(({ path, sitemap }) => ({ path, ...sitemap })),
  ...blogPosts.map(({ slug, publishDate }) => ({
    path: `/blog/${slug}`,
    lastModified: publishDate,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  })),
];

const headTags = (helmet: HelmetServerState | undefined): string => {
  if (!helmet) {
    throw new Error('The page rendered without any head tags');
  }
  return [helmet.title, helmet.meta, helmet.link].map(String).filter(Boolean).join('\n  ');
};

export const renderPage = async ({ path, mode }: IPageToRender): Promise<IRenderedPage> => {
  const helmetContext: { helmet?: HelmetServerState } = {};
  const palette = getPaletteIdForDate();

  if (mode === 'shell') {
    renderToString(
      <HelmetProvider context={helmetContext}>
        <StaticRouter location={path}>
          <RouteSEO />
        </StaticRouter>
      </HelmetProvider>
    );
    return { head: headTags(helmetContext.helmet), styles: '', body: '', palette, chunkName: null };
  }

  await preloadPage(path);

  const cache = createAppStyleCache();
  const { constructStyleTagsFromChunks, extractCriticalToChunks } = createEmotionServer(cache);
  const body = renderToString(
    <React.StrictMode>
      <CacheProvider value={cache}>
        <HelmetProvider context={helmetContext}>
          <StaticRouter location={path}>
            <AppContent initialPaletteId={palette} />
          </StaticRouter>
        </HelmetProvider>
      </CacheProvider>
    </React.StrictMode>
  );

  return {
    head: headTags(helmetContext.helmet),
    styles: constructStyleTagsFromChunks(extractCriticalToChunks(body)),
    body,
    palette,
    chunkName: chunkNameFor(path),
  };
};
