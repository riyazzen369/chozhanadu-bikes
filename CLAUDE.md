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
Original flow (client-approved): Himalayan dark-showroom ignition reveal → headlight → Interceptor engine → tank badge → wheel → RC 200 studio finale.
Built by `scripts/build_film_v3.py` (low-key grade, light sweep, smoke, crossfade dips). The finale still comes from `scripts/studio_v3.py`, which renders the RC 200 from a clean rembg **BiRefNet** cut-out (`scripts/masks.py`, edge refine + plate blur in `scripts/build_film2.py`) on a studio floor with contact shadow + reflection, at exact frame aspect and centred in the safe box. Sources live in `/workspace/chozhanadu-work/film/src` and `/workspace/chozhanadu-work/v2/src` on the build box (not in repo). (`build_film2.py` can also render a seven-bike version; not used.)
`src/pages/home.ts` draws "cover" but shrinks/offsets so the manifest safe box is always fully on screen (360px phones to wide desktops) and exposes it as `canvas.dataset.safe` for tests. Keyframes preload first; reduced-motion users get the final frame. The overlay header turns solid (`.is-solid`) once the film scrolls away.

## Tests
`npm test` — `tests/site.spec.ts`. Booking inserts are mocked (`page.route`) so tests never write to the real DB. Preview server runs on port 4391.

### Film: upscaling, formats, smoothness (Dec 2026)
- Sources s1–s5 are upscaled ×2 with Real-ESRGAN (x2plus ONNX, CPU, tiled) via `scripts/upscale_src.py` → `film/src_up/`; `scripts/build_film_v3.py` prefers those. Frames stay 720×1280 (p) / 1440×810 (l) to cap decoded memory on mid-range Android.
- Each frame ships as AVIF (q52/48, ~2.5 MB per set) and WebP (q76/72, ~3.3 MB per set); `manifest.formats` = ["avif","webp"]. home.ts feature-detects AVIF and sets `canvas.dataset.fmt`.
- home.ts: frames fetched → `createImageBitmap` (off-main-thread decode; `<img>.decode()` fallback when deviceMemory < 4), keyframes first, 4 parallel loaders (2 on Save-Data/2g); scrub is one gsap.ticker lerp that redraws only on frame change; canvas backing store capped at dpr 2 and not reallocated on URL-bar resizes; stage/canvas on their own GPU layers.

### Mobile UX pass (Dec 2026)
- Layout (`src/lib/layout.ts`): full-screen menu sheet (inert when closed, staggered links, Esc/back closes), phone action bar `.m-bar` (Call · WhatsApp · Browse/Sell) on every page except bike (its own `.sticky-cta`) and admin; on home it slides in only after the film (`body.film-done`). Scroll reveals via IntersectionObserver only for below-the-fold blocks (no LCP delay); cross-page view transitions; all off under prefers-reduced-motion.
- Buy filters: chip groups in a bottom sheet on <900px (swipe down / backdrop / Esc to close, "Show N bikes", active-filter badge), inline panel on desktop; sort select sits in the sticky buy bar (`form="f"`).
- Forms (`src/lib/forms.ts`): inline validation on blur + live while fixing (`checkField`, `.err-msg`, aria-invalid), tel/email/numeric keyboards, autocomplete, enterkeyhint, 16px fields; success card animates in and scrolls into view. Sheets have a grab handle and swipe-to-close.
- Tap targets ≥44px everywhere (header icons stay 44px at 360px), safe-area insets on header/wrap/bars/sheets, `main{min-height:100svh}` to keep CLS ≈ 0. Tests: tap-target/16px, drawer, filter sheet, gallery snap, inline validation, CLS; Playwright project `android-landscape` (915×412) added.

### Film v4 + high-res photos (Dec 2026)
- Home film is no longer scroll-scrubbed: one gesture (swipe up / wheel / ↓ PgDn Space End / tap "Swipe up") autoplays all 96 frames (~5.2 s phones, 5.6 s desktop, eased, never stalls), scroll locked (`html.film-lock`, Lenis stopped, film `touch-action:none` while idle/playing), holds 0.9 s on the RC 200 finale, then glides to `#after-film` ("What do you need?") and the showroom. Back at scrollY 0 → resets to frame 0 for replay. Reduced motion: finale shown still, normal scrolling. GSAP/ScrollTrigger dropped (Lenis only).
- Flow: s1 Himalayan reveal → s2–s4 Interceptor close-ups → s5 → R15 → Duke → MT-15 → RC 200 finale. New bike stills: `scripts/stills_v4.py` (BiRefNet cut-outs from v2, plates blurred, IG text removed, Real-ESRGAN x2 sources); frames: `scripts/build_film_v4.py` → `public/film/{p,l}` (720×1280 / 1440×810) and hi tier `{ph,lh}` (1080×1920 / 1920×1080), AVIF + WebP.
- Tiers (home.ts): hi when deviceMemory ≥ 6 (or unknown), ≥ 6 cores, no Save-Data/2g/3g and a dense enough screen; hi keeps a 30-frame decoded window (sliding, bitmaps closed behind), std decodes all. `canvas.dataset.tier` = hi|std.
- Listing/gallery photos: Real-ESRGAN x2 masters (`scripts/upscale_pool.py`, 2160 px) → `-600/-1080/-1600/-2160` `.avif` + `.webp`, served via `<picture>` (`pic()` in data.ts). og.jpg is 2400×1260 from an x2 master. The logo is left unaltered (brand rule).

### Film v5 framing (Dec 2026)
- Every shot except the RC 200 finale is a tight cinematic push-in cropped from the Real-ESRGAN x2 masters (`film/src_up/`): s1–s5 zoom 1.1→1.46, R15 1.55→1.85 (front 3/4), Duke 2.05→2.4 (headlamp + front wheel), MT-15 1.5→1.8; slow focal drift, 5-frame crossfades (XF=5). The finale (studio still, 1.9→1.0) ends wide and fully visible. 91 frames. New bike masters: `scripts/prep_v5.py` (plates blurred, IG caption band masked); frames: `scripts/build_film_v5.py`.
