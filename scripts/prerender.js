#!/usr/bin/env node

/**
 * Runs after `react-scripts build`. Renders every public route to its own HTML
 * file with the real React components, then writes sitemap.xml from the same
 * route list. src/index.tsx hydrates that HTML in the browser.
 *
 * Routes come from src/config/siteRoutes.ts and src/data/blogPosts.ts.
 */

const fs = require('fs');
const path = require('path');
const { buildServerBundle } = require('./build-server-bundle');
const { buildPageHtml, buildSitemap, localFilesIn, outputFileFor } = require('./prerender-html');

const BUILD = path.join(__dirname, '..', 'build');
const INDEX = path.join(BUILD, 'index.html');
const STATS = path.join(BUILD, 'bundle-stats.json');

const readChunkAssets = () => {
  const { namedChunkGroups } = JSON.parse(fs.readFileSync(STATS, 'utf8'));
  return chunkName => {
    if (!chunkName) {
      return [];
    }
    const group = namedChunkGroups[chunkName];
    if (!group) {
      throw new Error(`No webpack chunk is named "${chunkName}". Check src/routes/pages.tsx.`);
    }
    return group.assets.map(asset => asset.name).filter(name => /\.(css|js)$/.test(name));
  };
};

const checkPage = (page, html, origin) => {
  const problems = [];
  const headings = (html.match(/<h1[\s>]/g) || []).length;
  if (page.mode === 'full' && headings !== 1) {
    problems.push(`has ${headings} <h1> elements instead of one`);
  }
  // React leaves this marker when a component suspended and fell back.
  if (html.includes('<!--$!-->')) {
    problems.push('rendered a loading state instead of its content');
  }
  localFilesIn(html, origin)
    .filter(file => !fs.existsSync(path.join(BUILD, file)))
    .forEach(file => problems.push(`points at ${file}, which is not in build/`));
  return problems.map(problem => `${page.path} ${problem}`);
};

const prerender = async () => {
  if (!fs.existsSync(INDEX) || !fs.existsSync(STATS)) {
    throw new Error('Run `npm run build`. This step needs its index.html and bundle-stats.json.');
  }

  const shell = fs.readFileSync(INDEX, 'utf8');
  const assetsFor = readChunkAssets();
  const app = require(await buildServerBundle());

  const problems = [];
  const pathsByTitle = new Map();
  const pages = app.pagesToRender();
  for (const page of pages) {
    const rendered = await app.renderPage(page);
    const html = buildPageHtml(shell, {
      ...rendered,
      path: page.path,
      key: page.path === app.NOT_FOUND_PATH ? '404' : page.path,
      assets: assetsFor(rendered.chunkName),
    });
    problems.push(...checkPage(page, html, app.SITE_ORIGIN));

    const [title] = html.match(/<title[^>]*>[^<]*<\/title>/) || [''];
    if (pathsByTitle.has(title)) {
      problems.push(`${page.path} has the same <title> as ${pathsByTitle.get(title)}`);
    }
    pathsByTitle.set(title, page.path);

    const output = path.join(BUILD, outputFileFor(page.path));
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, html);
  }

  if (problems.length > 0) {
    throw new Error(`Pre-rendering found problems:\n- ${problems.join('\n- ')}`);
  }

  const entries = app.sitemapEntries();
  fs.writeFileSync(path.join(BUILD, 'sitemap.xml'), buildSitemap(app.SITE_ORIGIN, entries));
  fs.unlinkSync(STATS);

  console.log(`Pre-rendered ${pages.length} pages. sitemap.xml lists ${entries.length} URLs.`);
};

prerender().then(
  // The bundle can leave browser-style timers running, so exit explicitly.
  () => process.exit(0),
  error => {
    console.error(error);
    process.exit(1);
  }
);
