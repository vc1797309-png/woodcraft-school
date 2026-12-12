import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type ViteDevServer } from 'vite';

import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';

const rawPort = process.env.PORT ?? '5173';

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH ?? '/';

let previewServer: ViteDevServer | undefined;

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'woodcraft-preview-prerender',
      apply: 'serve',
      configureServer(server: ViteDevServer) { previewServer = server; },
      async transformIndexHtml(html, context) {
        if (!previewServer) return html;
        const { render, headMarkup, applyPageMetadata } = await previewServer.ssrLoadModule('/src/prerender.tsx');
        const path = new URL(context.originalUrl ?? context.path, 'http://localhost').pathname;
        return applyPageMetadata(html, path)
          .replace('<div id="root"></div>', () => `<div id="root">${render(path)}</div>`)
          .replace('</head>', () => `${headMarkup(path)}</head>`);
      },
    },
    ...(process.env.NODE_ENV !== 'production' ? [runtimeErrorOverlay()] : []),
    ...(process.env.NODE_ENV !== 'production' &&
    process.env.REPL_ID !== undefined
      ? [
          await import('@replit/vite-plugin-cartographer').then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, '..'),
            }),
          ),
          await import('@replit/vite-plugin-dev-banner').then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
    minify: 'esbuild',
    cssMinify: true,
    cssCodeSplit: false,
  },
  optimizeDeps: {
    // The app has a single source HTML entry; avoid scanning prerendered output under dist/.
    entries: ['index.html'],
  },
  server: {
    port,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
