import { defineConfig } from 'vite';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

function offlinePrecache() {
  return {
    name: 'moneyroom-offline-precache',
    apply: 'build',
    closeBundle() {
      const root = join(process.cwd(), 'dist');
      const files = [];
      function walk(dir) {
        for (const entry of readdirSync(dir)) {
          const file = join(dir, entry);
          if (statSync(file).isDirectory()) walk(file);
          else if (entry !== 'precache.json') files.push(relative(root, file).replaceAll('\\', '/'));
        }
      }
      walk(root);
      writeFileSync(join(root, 'precache.json'), JSON.stringify(files));
    }
  };
}

export default defineConfig({ base: process.env.DEPLOY_BASE || '/', plugins: [offlinePrecache()] });
