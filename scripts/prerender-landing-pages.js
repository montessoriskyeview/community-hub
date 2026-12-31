#!/usr/bin/env node

/**
 * Writes page-specific HTML for public crawler pages after the CRA build.
 *
 * The homepage stays at build/index.html. Unknown URLs use build/404.html.
 * Listed routes such as /tour, /schedule, and /location get their own HTML
 * files so crawlers can read titles, canonicals, and body copy without
 * JavaScript. Blog articles are generated from the TypeScript sources.
 */

const fs = require('fs');
const path = require('path');
const {
  LANDING_PAGES,
  NOT_FOUND_PAGE,
  SITE_ORIGIN,
  landingPage,
  wrapPage,
} = require('./landing-pages');
const { extractBlogPosts } = require('./extract-blog-posts');

const ROOT = path.join(__dirname, '..');
const BUILD = path.join(ROOT, 'build');
const INDEX = path.join(BUILD, 'index.html');
const SPA = path.join(BUILD, 'spa.html');

const GENERIC_NOSCRIPT =
  'Montessori Skye View. Visit <a href="/">the homepage</a> or <a href="/tour">book a tour</a>. Call or text (760) 534-0671.';

const escapeHtml = value =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const replaceTagContent = (html, pattern, replacement) => {
  if (!pattern.test(html)) {
    throw new Error(`Could not find ${pattern} in HTML shell`);
  }
  return html.replace(pattern, replacement);
};

const upsertMeta = (html, attr, key, content) => {
  const pattern = new RegExp(
    `<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`,
    'i'
  );
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
};

const upsertCanonical = (html, href) => {
  const tag = `<link rel="canonical" href="${escapeHtml(href)}" />`;
  if (/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i.test(html)) {
    return html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      tag
    );
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
};

const replaceNoscript = (html, innerHtml) =>
  html.replace(
    /<noscript>[\s\S]*?<\/noscript>/i,
    `<noscript>${innerHtml}</noscript>`
  );

const replaceRoot = (html, body) => {
  if (!html.includes('<div id="root"></div>')) {
    throw new Error('Could not find an empty #root in HTML shell');
  }
  return html.replace(
    '<div id="root"></div>',
    `<div id="root">\n    ${body}\n  </div>`
  );
};

const removeHeroPreload = html =>
  html
    .replace(/\s*<!-- Homepage LCP photo[\s\S]*?-->/, '')
    .replace(
      /<link\s+rel="preload"\s+as="image"[^>]*href="[^"]*IMG_6887-294\.webp"[^>]*\/?>/i,
      ''
    );

const applyLandingPage = (shell, page) => {
  let html = shell;
  html = replaceTagContent(
    html,
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(page.title)}</title>`
  );
  html = upsertMeta(html, 'name', 'title', page.title);
  html = upsertMeta(html, 'name', 'description', page.description);
  html = upsertMeta(html, 'name', 'keywords', page.keywords);
  html = upsertMeta(html, 'name', 'robots', page.robots || 'index, follow');
  html = upsertMeta(html, 'property', 'og:title', page.title);
  html = upsertMeta(html, 'property', 'og:description', page.description);
  html = upsertMeta(html, 'property', 'og:url', page.canonical);
  html = upsertMeta(html, 'property', 'twitter:title', page.title);
  html = upsertMeta(html, 'property', 'twitter:description', page.description);
  html = upsertMeta(html, 'property', 'twitter:url', page.canonical);
  html = upsertCanonical(html, page.canonical);
  html = replaceNoscript(html, page.noscript);
  html = replaceRoot(html, page.body);
  if (!page.keepHeroPreload) {
    html = removeHeroPreload(html);
  }
  if (
    (!html.includes(page.title) && !html.includes(escapeHtml(page.title))) ||
    !html.includes('data-prerendered=')
  ) {
    throw new Error(`Prerendered HTML for ${page.path} is missing required content`);
  }
  return html;
};

const writeSpaShell = shell => {
  let html = replaceNoscript(shell, GENERIC_NOSCRIPT);
  html = upsertMeta(html, 'name', 'robots', 'noindex, follow');
  fs.writeFileSync(SPA, html);
};

const writeNotFoundPage = shell => {
  const html = applyLandingPage(shell, NOT_FOUND_PAGE).replace(
    /\s*<link rel="canonical" href="[^"]*"\s*\/?>/i,
    ''
  );
  fs.writeFileSync(path.join(BUILD, '404.html'), html);
};

const blogPages = () => {
  const posts = extractBlogPosts();
  const listItems = posts
    .map(
      post =>
        `<li><a href="/blog/${post.slug}">${escapeHtml(post.title)}</a><p>${escapeHtml(post.excerpt)}</p></li>`
    )
    .join('\n          ');

  const indexPage = landingPage({
    path: '/blog',
    title: 'Learning Insights & Resources | Montessori Skye View',
    description:
      'Guides for Las Vegas families on Montessori homeschool co-ops, elementary and middle school, and how a Montessori day differs from a traditional classroom.',
    keywords:
      'homeschool co-op Las Vegas, Montessori elementary Las Vegas, Montessori vs traditional school, Skye Canyon, Northwest Las Vegas',
    body: wrapPage(
      'blog',
      `
        <h1>Learning Insights &amp; Resources</h1>
        <p>Guides for Las Vegas families on Montessori homeschool co-ops, elementary and middle school, and how a Montessori day differs from a traditional classroom.</p>
        <ul>
          ${listItems}
        </ul>
      `
    ),
    noscript:
      'Montessori Skye View blog. <a href="/blog">Read the articles</a> or <a href="/schedule">see the schedule</a>.',
  });

  const articlePages = posts.map(post =>
    landingPage({
      path: post.path,
      title: `${post.title} | Montessori Skye View`,
      description: post.excerpt,
      keywords: 'Montessori Skye View, homeschool cooperative Las Vegas, Skye Canyon',
      body: wrapPage(
        `blog-${post.slug}`,
        `
        <h1>${escapeHtml(post.title)}</h1>
        <p>${escapeHtml(post.excerpt)}</p>
        ${post.content}
        <p><a href="/blog">All articles</a> · <a href="/schedule">Schedule &amp; Contribution</a> · <a href="/registration">Registration</a></p>
      `
      ),
      noscript: `${escapeHtml(post.title)}. <a href="${post.path}">Read the article</a>.`,
    })
  );

  return [indexPage, ...articlePages];
};

const allPages = () => [...LANDING_PAGES, ...blogPages()];

const prerender = () => {
  if (!fs.existsSync(INDEX)) {
    throw new Error('build/index.html is missing. Run the production build first.');
  }

  const shell = fs.readFileSync(INDEX, 'utf8');
  writeSpaShell(shell);
  writeNotFoundPage(shell);

  allPages().forEach(page => {
    const html = applyLandingPage(shell, page);
    const outputPath = path.join(BUILD, page.output);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, html);
    process.stdout.write(`Prerendered ${page.path} -> build/${page.output}\n`);
  });
};

if (require.main === module) {
  try {
    prerender();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

module.exports = {
  applyLandingPage,
  prerender,
  replaceRoot,
  allPages,
  SITE_ORIGIN,
};
