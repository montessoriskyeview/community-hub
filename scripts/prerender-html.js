/**
 * Pure string helpers for scripts/prerender.js: fitting a rendered page into
 * the built HTML shell, and writing sitemap.xml.
 */

const EMPTY_ROOT = '<div id="root"></div>';

const escapeXml = value =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Replace text that must be there, so a template change fails the build. */
const replaceOnce = (html, target, replacement, label) => {
  const next = html.replace(target, () => replacement);
  if (next === html) {
    throw new Error(`Could not find ${label} in build/index.html`);
  }
  return next;
};

/** /schedule/full-time -> schedule/full-time.html, matching netlify.toml. */
const outputFileFor = routePath =>
  routePath === '/' ? 'index.html' : `${routePath.replace(/^\//, '')}.html`;

const assetTags = files =>
  files
    .map(file =>
      file.endsWith('.css')
        ? `<link href="/${file}" rel="stylesheet">`
        : `<link rel="preload" as="script" href="/${file}">`
    )
    .join('');

/**
 * @param {string} shell build/index.html as Create React App wrote it
 * @param {object} page
 * @param {string} page.path
 * @param {string} page.head title, meta, and canonical tags
 * @param {string} page.styles critical CSS from Emotion
 * @param {string} page.body rendered app, or '' for a page rendered in the browser
 * @param {string} page.palette palette the body was rendered with
 * @param {string[]} page.assets CSS and JS files of the page's own chunk
 * @param {string} page.key value the browser compares with its URL
 */
const buildPageHtml = (shell, { path, head, styles, body, palette, assets, key }) => {
  // The shell's defaults are marked data-rh. Each page brings its own set.
  let html = shell.replace(/<(?:meta|link)\b[^>]*\bdata-rh="true"[^>]*>/g, '');
  html = replaceOnce(html, /<title>[^<]*<\/title>/, head, '<title>');

  if (path !== '/') {
    html = replaceOnce(
      html,
      /<link\b[^>]*\brel="preload"[^>]*IMG_6887-294\.webp[^>]*>/,
      '',
      'the homepage photo preload'
    );
  }

  if (!body) {
    return html;
  }

  html = replaceOnce(html, '</head>', `${styles}${assetTags(assets)}</head>`, '</head>');
  html = replaceOnce(html, /<noscript>[\s\S]*?<\/noscript>/, '', '<noscript>');
  return replaceOnce(
    html,
    EMPTY_ROOT,
    `<div id="root" data-prerendered="${escapeXml(key)}" data-palette="${palette}">${body}</div>`,
    'an empty #root'
  );
};

const buildSitemap = (origin, entries) => {
  const urls = entries.map(
    ({ path, lastModified, changeFrequency, priority }) => `  <url>
    <loc>${escapeXml(`${origin}${path}`)}</loc>
    <lastmod>${lastModified}</lastmod>
    <changefreq>${changeFrequency}</changefreq>
    <priority>${priority.toFixed(1)}</priority>
  </url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
};

/** Files on this site that a page points at, including its share image. */
const localFilesIn = (html, origin) => {
  const files = new Set();
  const pattern = /(?:src|href|content)="([^"]+)"/g;
  let match = pattern.exec(html);
  while (match) {
    const url = match[1].startsWith(`${origin}/`) ? match[1].slice(origin.length) : match[1];
    if (/^\/(?!\/)[^?#]*\.[a-z0-9]+$/i.test(url)) {
      files.add(decodeURI(url));
    }
    match = pattern.exec(html);
  }
  return [...files];
};

module.exports = { buildPageHtml, buildSitemap, localFilesIn, outputFileFor };
