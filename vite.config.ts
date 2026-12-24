/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import mdx from '@mdx-js/rollup';
import remarkGfm from 'remark-gfm';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * MDX compiles .mdx files. @mdx-js/rollup drops the query before its filter, so `index.mdx?raw`
 * (used by search) would be compiled too. Skip ?raw and ?url imports: those must stay plain text.
 */
function mdxPlugin(): Plugin {
  const plugin = mdx({ providerImportSource: '@mdx-js/react', mdExtensions: [], remarkPlugins: [remarkGfm] }) as Plugin;
  const transform = plugin.transform;
  if (typeof transform !== 'function') throw new Error('Unexpected @mdx-js/rollup plugin shape');
  return {
    ...plugin,
    enforce: 'pre',
    transform(code, id, options) {
      if (/[?&](raw|url)\b/.test(id)) return null;
      return transform.call(this, code, id, options);
    },
  };
}

/**
 * Project root with an upper-case drive letter. On Windows a shell may start in "d:\..." while Node
 * resolves node_modules as "D:\..."; Vitest then loads two copies of its runner and every test file
 * fails with "Cannot read properties of undefined (reading 'config')". One spelling avoids that.
 */
const ROOT = fileURLToPath(new URL('.', import.meta.url)).replace(/^[a-z]:/, (drive) => drive.toUpperCase());

// Only VITE_-prefixed variables are exposed to the browser. Voice API keys must never use that prefix.
export default defineConfig({
  root: ROOT,
  plugins: [
    mdxPlugin(),
    react({ include: /\.(mdx|js|jsx|ts|tsx)$/ }),
    tailwindcss(),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  envPrefix: 'VITE_PUBLIC_',
  // Vitest gets its own cache so a running dev server cannot change dependencies under it.
  cacheDir: process.env.VITEST ? 'node_modules/.vite-vitest' : 'node_modules/.vite',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 800,
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'node', environment: 'node', include: ['scripts/**/*.test.ts', 'src/**/*.test.ts'], exclude: ['src/store/**'] },
      },
      {
        extends: true,
        test: { name: 'dom', environment: 'jsdom', include: ['src/**/*.test.tsx', 'src/store/**/*.test.ts'], setupFiles: ['src/test/setup-dom.ts'] },
      },
    ],
  },
});
