#!/usr/bin/env node

/**
 * Keeps Jest files out of the published site.
 *
 * Create React App only bundles modules reachable from src/index.tsx, and
 * Netlify only bundles modules reachable from netlify/functions. This script
 * checks that graph before the build, then checks the emitted files after.
 *
 *   node scripts/assert-build-excludes-tests.js --graph
 *   node scripts/assert-build-excludes-tests.js --artifacts
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const BUILD = path.join(ROOT, 'build');

const CODE_EXTENSIONS = [
  '.web.mjs',
  '.mjs',
  '.web.js',
  '.js',
  '.web.ts',
  '.ts',
  '.web.tsx',
  '.tsx',
  '.json',
  '.web.jsx',
  '.jsx',
];

const PARSEABLE = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs']);

const TEST_HELPERS = new Set([
  'setupTests.ts',
  'setupTests.js',
  'testUtils.tsx',
  'testUtils.ts',
  'mobileTestUtils.tsx',
  'mobileTestUtils.ts',
]);

const SHIPPED_TEST_MARKERS = [
  '@testing-library/',
  'react-dom/test-utils',
  '@testing-library/jest-dom',
  'identity-obj-proxy',
  '[MOCK ANALYTICS]',
  '[DEV ANALYTICS]',
  'Using mock analytics for test environment',
  'Using development analytics',
];

const importFromPattern =
  /(?:import|export)\s+(?:type\s+)?[\s\S]*?\sfrom\s+['"]([^'"]+)['"]/g;
const importSideEffectPattern = /import\s+['"]([^'"]+)['"]/g;
const importDynamicPattern = /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
const requirePattern = /require\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

const isTestModule = filePath => {
  const base = path.basename(filePath);
  const normalized = filePath.split(path.sep).join('/');
  if (/\.(test|spec)\.[cm]?[jt]sx?$/.test(base)) {
    return true;
  }
  if (TEST_HELPERS.has(base)) {
    return true;
  }
  return (
    normalized.includes('/__tests__/') || normalized.includes('/__mocks__/')
  );
};

const isSourceMapTestModule = source => {
  const normalized = source.replace(/\\/g, '/');
  if (normalized.includes('node_modules/@testing-library')) {
    return true;
  }
  if (normalized.includes('react-dom/test-utils')) {
    return true;
  }
  if (normalized.includes('identity-obj-proxy')) {
    return true;
  }
  return (
    /(?:^|\/)__tests__\//.test(normalized) ||
    /(?:^|\/)__mocks__\//.test(normalized) ||
    /\.(?:test|spec)\.[cm]?[jt]sx?(?:\?|$)/.test(normalized) ||
    /(?:^|\/)(?:setupTests|testUtils|mobileTestUtils)\.[jt]sx?(?:\?|$)/.test(
      normalized
    )
  );
};

const stripComments = source =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');

const importedSpecifiers = source => {
  const specs = new Set();
  const text = stripComments(source);
  for (const pattern of [
    importFromPattern,
    importSideEffectPattern,
    importDynamicPattern,
    requirePattern,
  ]) {
    pattern.lastIndex = 0;
    let match = pattern.exec(text);
    while (match) {
      specs.add(match[1]);
      match = pattern.exec(text);
    }
  }
  return specs;
};

const resolveFile = candidate => {
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }
  for (const extension of CODE_EXTENSIONS) {
    const withExtension = candidate + extension;
    if (fs.existsSync(withExtension) && fs.statSync(withExtension).isFile()) {
      return withExtension;
    }
  }
  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    for (const extension of CODE_EXTENSIONS) {
      const indexFile = path.join(candidate, `index${extension}`);
      if (fs.existsSync(indexFile)) {
        return indexFile;
      }
    }
  }
  return null;
};

const resolveSpecifier = (fromFile, specifier) => {
  const bare = specifier.split('?')[0].split('#')[0];
  if (bare.startsWith('.')) {
    return resolveFile(path.resolve(path.dirname(fromFile), bare));
  }
  if (bare.startsWith('/') || bare.startsWith('@')) {
    return null;
  }
  return resolveFile(path.join(SRC, bare));
};

const relativeToRoot = filePath => path.relative(ROOT, filePath);

const importChain = (filePath, parents) => {
  const chain = [];
  let current = filePath;
  const seen = new Set();
  while (current && !seen.has(current)) {
    seen.add(current);
    chain.push(relativeToRoot(current));
    current = parents.get(current);
  }
  return chain.reverse().join('\n  imported by ');
};

const productionEntries = () => {
  const entries = [path.join(SRC, 'index.tsx')];
  const functionsDir = path.join(ROOT, 'netlify', 'functions');
  if (fs.existsSync(functionsDir)) {
    for (const name of fs.readdirSync(functionsDir)) {
      if (/\.(ts|tsx|js|jsx|mjs)$/.test(name)) {
        entries.push(path.join(functionsDir, name));
      }
    }
  }
  return entries;
};

const countTestFiles = directory => {
  let count = 0;
  if (!fs.existsSync(directory)) {
    return 0;
  }
  for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      count += countTestFiles(full);
    } else if (isTestModule(full)) {
      count += 1;
    }
  }
  return count;
};

const checkGraph = () => {
  const parents = new Map();
  const seen = new Set();
  const queue = [];
  const leaks = [];

  for (const entry of productionEntries()) {
    if (!fs.existsSync(entry)) {
      console.error(`Missing production entry: ${relativeToRoot(entry)}`);
      process.exit(1);
    }
    queue.push(entry);
  }

  while (queue.length > 0) {
    const filePath = queue.pop();
    if (seen.has(filePath)) {
      continue;
    }
    seen.add(filePath);

    if (isTestModule(filePath)) {
      leaks.push(filePath);
      continue;
    }

    const extension = path.extname(filePath);
    if (!PARSEABLE.has(extension)) {
      continue;
    }

    const source = fs.readFileSync(filePath, 'utf8');
    for (const specifier of importedSpecifiers(source)) {
      const resolved = resolveSpecifier(filePath, specifier);
      if (!resolved || seen.has(resolved)) {
        continue;
      }
      if (resolved.split(path.sep).includes('node_modules')) {
        continue;
      }
      if (!parents.has(resolved)) {
        parents.set(resolved, filePath);
      }
      queue.push(resolved);
    }
  }

  const testFilesOnDisk = countTestFiles(SRC);
  if (leaks.length > 0) {
    console.error(
      `Production entries reach ${leaks.length} test module${
        leaks.length === 1 ? '' : 's'
      }:`
    );
    for (const leak of leaks) {
      console.error(`\n${importChain(leak, parents)}`);
    }
    process.exit(1);
  }

  console.log(
    `Production graph: ${seen.size} modules from src/index.tsx and Netlify functions.`
  );
  console.log(
    `${testFilesOnDisk} test-only files on disk, none reachable from the production entries.`
  );
};

const walkFiles = directory => {
  const files = [];
  for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else {
      files.push(full);
    }
  }
  return files;
};

const formatBytes = bytes => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const gzipSize = filePath =>
  zlib.gzipSync(fs.readFileSync(filePath), {level: 9}).length;

const checkArtifacts = () => {
  if (!fs.existsSync(BUILD)) {
    console.error('No build/ directory. Run npm run build first.');
    process.exit(1);
  }

  const files = walkFiles(BUILD);
  const problems = [];

  for (const filePath of files) {
    const relative = relativeToRoot(filePath);
    if (isTestModule(filePath)) {
      problems.push(`${relative} is a test file in the build output`);
      continue;
    }

    const extension = path.extname(filePath);
    if (extension === '.map') {
      let map;
      try {
        map = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } catch (error) {
        problems.push(`${relative} is not valid source-map JSON`);
        continue;
      }
      for (const source of map.sources || []) {
        if (isSourceMapTestModule(source)) {
          problems.push(`${relative} includes test module ${source}`);
        }
      }
      continue;
    }

    if (!['.js', '.css', '.html', '.txt', '.json'].includes(extension)) {
      continue;
    }

    const text = fs.readFileSync(filePath, 'utf8');
    for (const marker of SHIPPED_TEST_MARKERS) {
      if (text.includes(marker)) {
        problems.push(`${relative} contains "${marker}"`);
      }
    }
    if (text.includes('/__tests__/') || text.includes('__mocks__')) {
      problems.push(`${relative} contains a test-directory path`);
    }
    if (/\.(?:test|spec)\.[jt]sx?/.test(text)) {
      problems.push(`${relative} contains a test filename`);
    }
  }

  const javascript = files.filter(filePath => filePath.endsWith('.js'));
  const stylesheets = files.filter(filePath => filePath.endsWith('.css'));
  const summarize = group => {
    const raw = group.reduce((sum, filePath) => sum + fs.statSync(filePath).size, 0);
    const gzip = group.reduce((sum, filePath) => sum + gzipSize(filePath), 0);
    return `${group.length} files, ${formatBytes(raw)} raw, ${formatBytes(gzip)} gzip`;
  };

  if (problems.length > 0) {
    console.error('Test code shipped in build/:');
    for (const problem of problems) {
      console.error(`- ${problem}`);
    }
    process.exit(1);
  }

  console.log('Build output contains no test modules, test helpers, or Testing Library code.');
  console.log(`JavaScript: ${summarize(javascript)}`);
  console.log(`CSS: ${summarize(stylesheets)}`);
};

const mode = process.argv.includes('--artifacts') ? 'artifacts' : 'graph';
if (mode === 'artifacts') {
  checkArtifacts();
} else {
  checkGraph();
}
