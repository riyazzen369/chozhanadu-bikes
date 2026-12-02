# CLAUDE.md — working on this repo

## Stack
Vite multi-page app + TypeScript, no framework. `base: "./"` so it works under `/chozhanadu-bikes/` on GitHub Pages.
- `scripts/gen-pages.mjs` writes the 13 root HTML shells (meta/OG/canonical). Edit it, not the .html files. `npm run build` runs it.
- Each page = `src/pages/<name>.ts`, which renders into `<main id="main">` and calls `mountLayout()` (header, drawer, footer, WhatsApp button, sample-data ribbon).
- Shared: `src/lib/` — `data.ts` (Supabase bikes → falls back to `demo-bikes.ts`), `forms.ts` (slot picker, validation, booking insert, offline queue + WhatsApp fallback, bottom sheet), `card.ts`, `emi.ts`, `wishlist.ts`, `sb.ts` (lazy supabase-js).
- Styles: `src/styles/base.css` (tokens, components), `home.css` (film), `pages.css`.
- Fonts are self-hosted in `src/assets/fonts` (imported via CSS so hashed paths work under the sub-path).

## Rules (client requirements)
- Logo is the client's own file, used **unaltered** (only resized) — `public/logo-*.webp`, original in `public/logo-original.jpg`.
- Palette comes from the logo: black #040404, chrome #D5D5D7, gunmetal #6F6564, orange #E86A22, blue #055198.
- **No prices / down payments shown** until the client says so → `BRAND.showPrices`. Cards say "Call for price".
- **No invented promises** (warranty, inspection points, returns, guaranteed loans). Unconfirmed services carry `confirmed: false` and show "To be confirmed".
- Stock is **sample data** (from past Instagram posts) while `BRAND.demo` is true — ribbon + "Sample" tags.
- Number plates in all photos are blurred (`scripts/blur_plates.py`). Keep it that way for any new photo.
- Supabase: publishable/anon key only. **Never commit a service-role key or any secret.** RLS on every table (`supabase/schema.sql`).
- Deploy = `npm run deploy` → gh-pages branch with `.nojekyll`, **no CNAME**.

## Film
`public/film/{p,l}/000-074.webp` (portrait 720x1280 / landscape 1440x810) + `manifest.json` (frame count, shot list and a per-orientation **safe box**).
Seven of the client's own bikes in sequence: Himalayan 411 → MT-15 → Interceptor 650 → R15 V3 → NS200 → Duke 250 → RC 200 (studio finale with floor shadow + reflection).
Built by `scripts/build_film2.py` (numpy/opencv): each bike is cut out with rembg **BiRefNet** (`scripts/masks.py birefnet-general-lite`), edge-refined (haze removal, 1px choke, feather, colour decontamination), plates pixelated+blurred from listed boxes, placed centred inside the safe box, over a blurred/darkened copy of its own photo (Instagram text band removed first). Sources live in `/workspace/chozhanadu-work/v2/src` on the build box (not in repo).
`src/pages/home.ts` draws "cover" but shrinks/offsets so the manifest safe box is always fully on screen (360px phones to wide desktops) and exposes it as `canvas.dataset.safe` for tests. Keyframes preload first; reduced-motion users get the final frame. The overlay header turns solid (`.is-solid`) once the film scrolls away.

## Tests
`npm test` — `tests/site.spec.ts`. Booking inserts are mocked (`page.route`) so tests never write to the real DB. Preview server runs on port 4391.
