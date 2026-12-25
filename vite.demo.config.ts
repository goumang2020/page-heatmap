import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// A self-contained trusted local fixture; no URL proxy or remote-page execution.
export default defineConfig({
  base: './',
  build: { outDir: 'demo-dist' },
  plugins: [{
    name: 'demo-licenses',
    generateBundle() {
      const project = readFileSync('LICENSE', 'utf8');
      const simpleheat = readFileSync('node_modules/simpleheat/LICENSE', 'utf8');
      this.emitFile({ type: 'asset', fileName: 'licenses.txt', source: `${project}\n\nsimpleheat\n${simpleheat}` });
    },
  }],
});
