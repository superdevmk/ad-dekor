import { defineConfig } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { cpSync, copyFileSync, existsSync, mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));

const ROOT_STATIC_FILES = ['LOGO.jpeg', 'ABOUT PHOTO.png', 'HERO BANNER.png'];

function rootAssetsPlugin() {
  const assetPrefixes = ['/GALERI/', '/LLOJET/'];

  return {
    name: 'root-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0] ?? '';
        const decoded = decodeURIComponent(url.slice(1));
        const isAsset =
          assetPrefixes.some((p) => url.startsWith(p)) || ROOT_STATIC_FILES.includes(decoded);
        if (!isAsset) return next();

        const filePath = resolve(__dirname, decodeURIComponent(url.slice(1)));
        if (!existsSync(filePath)) return next();

        import('fs').then(({ createReadStream }) => {
          const ext = filePath.split('.').pop()?.toLowerCase();
          const types = {
            jpeg: 'image/jpeg',
            jpg: 'image/jpeg',
            png: 'image/png',
            webp: 'image/webp',
            gif: 'image/gif',
          };
          res.setHeader('Content-Type', types[ext] || 'application/octet-stream');
          createReadStream(filePath).pipe(res);
        });
      });
    },
    closeBundle() {
      const out = resolve(__dirname, 'dist');
      mkdirSync(out, { recursive: true });
      for (const dir of ['GALERI', 'LLOJET']) {
        const src = resolve(__dirname, dir);
        if (existsSync(src)) {
          cpSync(src, resolve(out, dir), { recursive: true });
        }
      }
      for (const file of ROOT_STATIC_FILES) {
        const src = resolve(__dirname, file);
        if (existsSync(src)) {
          copyFileSync(src, resolve(out, file));
        }
      }
    },
  };
}

export default defineConfig({
  root: '.',
  publicDir: 'public',
  plugins: [rootAssetsPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: true,
    minify: 'esbuild',
    rollupOptions: {
      input: resolve(__dirname, 'index.html'),
    },
  },
  server: {
    port: 5173,
    open: true,
  },
});
