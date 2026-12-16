const fs = require('fs');
const path = require('path');

/**
 * The dev server skips dotfiles, so /.well-known/ard.json would fall through
 * to index.html and fail the ARD audit. Serve the real manifest first.
 */
module.exports = function setupAgentDiscovery(app) {
  const manifestPath = path.join(__dirname, '../public/ard.json');

  app.get('/.well-known/ard.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/ai-catalog+json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(fs.readFileSync(manifestPath));
  });
};
