/**
 * Reads first-party blog copy from the TypeScript sources.
 *
 * The postbuild prerender cannot import TypeScript. These files keep article
 * HTML in template strings, so a small extractor is enough for static pages.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SOURCES = [
  path.join(ROOT, 'src/data/blogPosts.ts'),
  path.join(ROOT, 'src/data/blogArchive.ts'),
];

const readQuoted = (source, key) => {
  const pattern = new RegExp(`${key}:\\s*(['"])([\\s\\S]*?)\\1`);
  const match = source.match(pattern);
  return match ? match[2].replace(/\\'/g, "'").replace(/\\"/g, '"') : '';
};

const readTemplate = (source, key) => {
  const startToken = `${key}:`;
  const start = source.indexOf(startToken);
  if (start === -1) {
    return '';
  }
  const tick = source.indexOf('`', start);
  if (tick === -1) {
    return '';
  }
  let index = tick + 1;
  let value = '';
  while (index < source.length) {
    const char = source[index];
    if (char === '\\') {
      value += source[index + 1] || '';
      index += 2;
      continue;
    }
    if (char === '`') {
      break;
    }
    value += char;
    index += 1;
  }
  return value.trim();
};

const splitPostChunks = source => {
  const chunks = [];
  const marker = /(?:^|\n)\s*(?:note\(\{|\{)\s*\n\s*id:/g;
  let match = marker.exec(source);
  const starts = [];
  while (match) {
    starts.push(match.index);
    match = marker.exec(source);
  }
  starts.forEach((start, index) => {
    const end = index + 1 < starts.length ? starts[index + 1] : source.length;
    chunks.push(source.slice(start, end));
  });
  return chunks;
};

const extractBlogPosts = () => {
  const posts = [];
  const seen = new Set();

  SOURCES.forEach(filePath => {
    const source = fs.readFileSync(filePath, 'utf8');
    splitPostChunks(source).forEach(chunk => {
      const slug = readQuoted(chunk, 'slug');
      const title = readQuoted(chunk, 'title');
      const excerpt = readQuoted(chunk, 'excerpt');
      const content = readTemplate(chunk, 'content');
      const publishDate = readQuoted(chunk, 'publishDate');
      if (!slug || !title || !content) {
        throw new Error(`Could not extract a blog post from ${path.basename(filePath)}`);
      }
      if (seen.has(slug)) {
        return;
      }
      seen.add(slug);
      posts.push({
        slug,
        title,
        excerpt,
        content,
        publishDate,
        path: `/blog/${slug}`,
      });
    });
  });

  if (posts.length < 40) {
    throw new Error(`Expected at least 40 blog posts, found ${posts.length}`);
  }

  return posts;
};

module.exports = {
  extractBlogPosts,
};
