# A&D DEKOR — Website

Premium website for A&D Dekor (Kosovo). Images load dynamically from `GALERI/` and `LLOJET/` via a build-time manifest.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Production build

```bash
npm run build
npm run preview
```

Output is in `dist/` (includes copied `GALERI`, `LLOJET`, `LOGO.jpeg`).

## Deploy to Netlify

**Recommended:** connect the Git repo and let Netlify run the build (`netlify.toml` uses `npm run build` → `dist/`). Do not upload an old `dist` folder manually.

If you deploy by drag-and-drop, always run `npm run build` first and upload the **new** `dist` folder.

To see the welcome intro again on the live site: DevTools → Application → Session Storage → delete `addekor_intro_seen`, then hard refresh.

## Adding images

- **Gallery:** drop photos into `GALERI/` — they appear automatically on next `npm run dev` or `npm run build`.
- **Services:** drop images into `LLOJET/` — titles are mapped from filenames in `scripts/generate-manifest.mjs`.

## EmailJS (contact form)

1. Create a free account at [emailjs.com](https://www.emailjs.com/).
2. Add an email service pointing to **a.d.dekor@hotmail.com**.
3. Create a template with variables: `from_name`, `from_email`, `phone`, `message`.
4. Copy `.env.example` to `.env` and fill:

```
VITE_EMAILJS_PUBLIC_KEY=...
VITE_EMAILJS_SERVICE_ID=...
VITE_EMAILJS_TEMPLATE_ID=...
```

5. Restart the dev server.

## Deploy

Upload the contents of `dist/` to any static host (Netlify, Vercel, cPanel, etc.). Set your domain in `index.html` canonical URL when ready.
