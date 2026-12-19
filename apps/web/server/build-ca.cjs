// Run locally before shipping. The deploy receives this server-only bundle,
// never a dependency on a sibling checkout or a registry credential.
const path = require('node:path');
const { buildSync } = require('esbuild');
const kit = path.resolve(__dirname, '../../../../solana-launch-kit');
buildSync({
  stdin: {
    contents: "export { createContractAddressWatch } from './dist/ca-watch/index.js'; export { Connection, PublicKey } from '@solana/web3.js';",
    resolveDir: kit,
    sourcefile: 'ca-watch-entry.mjs',
  },
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'cjs',
  minify: true,
  legalComments: 'none',
  outfile: path.join(__dirname, 'ca-watch.bundle.cjs'),
});
