/**
 * Compiles src/entry-server.tsx for Node with Create React App's own webpack
 * config. Reusing that config is what keeps the two renders identical: CSS
 * module class names and hashed image URLs come out the same as in build/.
 */

process.env.NODE_ENV = 'production';
process.env.BABEL_ENV = 'production';

const path = require('path');
const webpack = require('webpack');
require('react-scripts/config/env');
const createConfig = require('react-scripts/config/webpack.config');

const ROOT = path.join(__dirname, '..');
const OUTPUT = path.join(ROOT, 'node_modules/.cache/prerender');

/** The rest write browser files, or repeat checks the main build already ran. */
const KEEP_PLUGINS = new Set(['ModuleNotFoundPlugin', 'DefinePlugin', 'MiniCssExtractPlugin']);

const serverConfig = () => {
  const config = createConfig('production');
  return {
    ...config,
    target: 'node',
    entry: path.join(ROOT, 'src/entry-server.tsx'),
    devtool: false,
    cache: false,
    output: {
      ...config.output,
      path: OUTPUT,
      filename: 'server.js',
      library: { type: 'commonjs2' },
    },
    optimization: { minimize: false },
    plugins: [
      ...config.plugins.filter(plugin => KEEP_PLUGINS.has(plugin.constructor.name)),
      new webpack.optimize.LimitChunkCountPlugin({ maxChunks: 1 }),
    ],
  };
};

const buildServerBundle = () =>
  new Promise((resolve, reject) => {
    webpack(serverConfig(), (error, stats) => {
      if (error) {
        reject(error);
        return;
      }
      if (stats.hasErrors()) {
        reject(new Error(stats.toString({ all: false, errors: true })));
        return;
      }
      resolve(path.join(OUTPUT, 'server.js'));
    });
  });

module.exports = { buildServerBundle };
