# Handover — Chozhanadu Bikes website

- Live: https://riyazzen369.github.io/chozhanadu-bikes/
- Repo: https://github.com/riyazzen369/chozhanadu-bikes (main = source, gh-pages = built site)
- Supabase project: `yswtqtranjfpkpxmioyq` (ap-south-1, free tier). Dashboard name is still "rideback-motors" — rename it in Supabase → Project Settings → General (the API can't rename it).

## What works
| Area | Status |
|---|---|
| Home | Scroll-scrubbed film (75 frames, portrait + landscape): from the client's own photos: Himalayan showroom reveal, Interceptor close-ups, clean RC 200 studio finale (shadow + reflection), finale centred and fully visible on 360px phones to desktop; quick actions, latest bikes, brands, steps, visit panel, Instagram band |
| Buy | Filters (brand, cc, year, km, type), sort, URL state, wishlist hearts |
| Bike page | Swipe gallery + thumbs, specs, highlights, Call / WhatsApp, "Book a visit / test ride" (slot picker), "Ask price & down payment", inline enquiry, indicative EMI calculator, more bikes, sticky mobile CTA bar |
| Sell | Bike details + showroom visit slot → booking (no online estimate: `sellEstimate: false`) |
| Service | Service booking (slot); finance, exchange, RTO, insurance as call-back requests (last three marked "To be confirmed") |
| Finance / Visit us / About / FAQ | Done, no invented promises |
| Login / wishlist | Email + password or magic link (Supabase Auth); wishlist syncs to account |
| Admin | `admin.html`: bookings inbox with status updates and type filter; bikes add / edit / delete / hide |
| Data safety | RLS on all tables; public can only insert bookings (status 'new') and read non-hidden bikes |
| Tests | Playwright 88/88 passing (Android 360x800, 390x844 & 412x915 touch emulation, desktop 1440x900) |

All bookings land in Supabase `bookings`. If the database can't be reached the request is kept on the visitor's phone and they're offered a pre-filled WhatsApp message.

## Needs the client / owner
1. **Address, opening hours, Google Maps pin** — currently "Pattabiraman Street, near Maruti Hospital, Trichy" from a 2023 listing, marked "to be confirmed".
2. **WhatsApp number** — site uses 97918 67693 for WhatsApp (not confirmed). Phones shown: 97918 67693, 90038 68484 (Threads also lists 93614 94043 — which ones to show?).
3. **Real stock** — the 7 bikes are samples from past posts. Add real ones in Admin (or send a list) and set `demo: false` in `src/config.ts`.
4. **Prices** — show prices on the site? If yes set `showPrices: true` and fill `price` per bike.
5. **Services** — confirm exchange, RTO transfer, insurance; any warranty / inspection / return promises they actually offer.
6. **Logo** — a transparent PNG / vector version would look better on the dark header; and written OK to use their Instagram photos.
7. **Admin account** — the owner signs up on `login.html`, then run in Supabase SQL editor:
   `insert into public.admins (user_id) select id from auth.users where email = 'OWNER_EMAIL';`
8. **Supabase Auth settings** (dashboard → Authentication → URL Configuration): set Site URL to the live URL and add it to Redirect URLs, otherwise confirmation / magic-link emails point at localhost. Default Supabase email sending is rate-limited (a few emails/hour) — add custom SMTP before real use.
9. **Domain** — none set (no CNAME). If they get one, add it in repo Settings → Pages.
10. Tagline / Tamil copy preference.

## Editing
- Business details: `src/config.ts`. Page copy: `src/pages/*.ts`. Then `npm run deploy`.
- New photos: square crop, blur plates (`scripts/blur_plates.py`), save as `public/images/bikes/<id>-<n>-{600,1080}.webp`, or paste full image URLs in Admin.

## Known limitations
- No image upload in Admin yet (paths / URLs only).
- Bookings don't notify by SMS/email yet — check the Admin page (or add a Supabase webhook later).

### Film: upscaling, formats, smoothness (Dec 2026)
- Sources s1–s5 are upscaled ×2 with Real-ESRGAN (x2plus ONNX, CPU, tiled) via `scripts/upscale_src.py` → `film/src_up/`; `scripts/build_film_v3.py` prefers those. Frames stay 720×1280 (p) / 1440×810 (l) to cap decoded memory on mid-range Android.
- Each frame ships as AVIF (q52/48, ~2.5 MB per set) and WebP (q76/72, ~3.3 MB per set); `manifest.formats` = ["avif","webp"]. home.ts feature-detects AVIF and sets `canvas.dataset.fmt`.
- home.ts: frames fetched → `createImageBitmap` (off-main-thread decode; `<img>.decode()` fallback when deviceMemory < 4), keyframes first, 4 parallel loaders (2 on Save-Data/2g); scrub is one gsap.ticker lerp that redraws only on frame change; canvas backing store capped at dpr 2 and not reallocated on URL-bar resizes; stage/canvas on their own GPU layers.

### Mobile UX pass (Dec 2026)
- Layout (`src/lib/layout.ts`): full-screen menu sheet (inert when closed, staggered links, Esc/back closes), phone action bar `.m-bar` (Call · WhatsApp · Browse/Sell) on every page except bike (its own `.sticky-cta`) and admin; on home it slides in only after the film (`body.film-done`). Scroll reveals via IntersectionObserver only for below-the-fold blocks (no LCP delay); cross-page view transitions; all off under prefers-reduced-motion.
- Buy filters: chip groups in a bottom sheet on <900px (swipe down / backdrop / Esc to close, "Show N bikes", active-filter badge), inline panel on desktop; sort select sits in the sticky buy bar (`form="f"`).
- Forms (`src/lib/forms.ts`): inline validation on blur + live while fixing (`checkField`, `.err-msg`, aria-invalid), tel/email/numeric keyboards, autocomplete, enterkeyhint, 16px fields; success card animates in and scrolls into view. Sheets have a grab handle and swipe-to-close.
- Tap targets ≥44px everywhere (header icons stay 44px at 360px), safe-area insets on header/wrap/bars/sheets, `main{min-height:100svh}` to keep CLS ≈ 0. Tests: tap-target/16px, drawer, filter sheet, gallery snap, inline validation, CLS; Playwright project `android-landscape` (915×412) added.
