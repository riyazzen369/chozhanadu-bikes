# Chozhanadu Bikes — complete handover (also CLAUDE.md)

> HANDOVER.md and CLAUDE.md are identical on purpose. Claude Code reads CLAUDE.md automatically; humans read HANDOVER.md.
> Last updated 2 Dec 2026, 7:30 AM IST. All times below are IST (UTC+5:30).

---

## 1. At a glance

| | |
|---|---|
| Client | **Chozhanadu Bikes, Trichy**: a used-bike showroom ("Sales & Service"), Tamil Nadu, India |
| Live site | https://riyazzen369.github.io/chozhanadu-bikes/ |
| Repo | https://github.com/riyazzen369/chozhanadu-bikes (public) |
| Branches | `main` = source · `gh-pages` = built site (GitHub Pages, `.nojekyll`, **no CNAME**) |
| Clone | `git clone https://github.com/riyazzen369/chozhanadu-bikes.git` |
| Backend | Supabase project **rideback-motors**, ref `yswtqtranjfpkpxmioyq`, region ap-south-1, free tier |
| Model | Cars24-style information architecture (buy · sell · service · finance), adapted to bikes; own design, copy and imagery |
| Status | All 13 pages live. Stock is **sample data** (`BRAND.demo = true`) until the client confirms real stock. |

### Latest commits on `main` (newest first)
| Commit | Time (IST) | What |
|---|---|---|
| `7b27f79` | 07:15 | Film v5: tight cinematic push-ins on every shot except the wide RC 200 finale |
| `03ac4de` | 07:06 | Film v4: one-gesture autoplay, then a glide into "What do you need?". Adds R15, Duke and MT-15, a hi-res frame tier, and Real-ESRGAN x2 listing photos as AVIF/WebP srcsets |
| `0438300` | 06:45 | Perf: public stock read via Supabase REST (no supabase-js on the critical path), plus a per-session cache |
| `fca8037` | 06:42 | Mobile UX pass: menu sheet, thumb bar, filter bottom sheet, gallery, inline validation, 44px targets, safe areas |
| `0b96594` | 06:32 | Film: Real-ESRGAN x2 sources, AVIF+WebP frames, ImageBitmap decode |
| `bba869b` | 06:22 | Film: restored the original 75-frame flow with the clean BiRefNet RC 200 studio finale |
| `6a75660` | 05:48 | Safe-box-aware frame drawing; captions clear of the nav; header wordmark fix |
| `d4e6912` | 05:48 | Film v2: a 7-bike version (later reverted at the user's request) |
| `a59a05b` … `c0ae020` | 03:21–03:50 | Scaffold, assets, all pages, Playwright suite, docs, a11y |

Each deploy adds a normal commit `deploy: <sha>` on `gh-pages`; there is no force push.

---

## 2. Client facts and sources
Public research was done 2 Dec 2026, about 3:15–3:30 AM IST. Sources:
- Instagram `@chozhanadu_bikes_trichy`, scraped with Apify `apify/instagram-scraper` (profile plus the latest 60 posts).
- Threads profile.
- Two 2023 YouTube descriptions by the third-party channel "Behind Visions".

Only facts that were actually found are used. Anything else is marked TO-CONFIRM in `src/config.ts`.

| Fact | Value | Source / status |
|---|---|---|
| Name on logo | CHOZHANADU BIKES — SALES & SERVICE | Logo |
| Spelling variants | "Cholanadu bikes" (YouTube `@cholanadubikes`), "CN Bikes" (`@cn_bikes_trichy`) | IG, YT |
| Bio lines used | "Trust is our priority", "Not an avg dealership" (as "Not an average dealership."), "Bikes @ affordable price + excellent condition", "Especially for elite bikes" | IG |
| Phones | **97918 67693** (bio "Enquiries") and **90038 68484** (in captions) | IG. Threads lists 93614 94043: **ask which numbers to show** |
| WhatsApp | The site uses 919791867693 | **TO-CONFIRM**: only a WhatsApp *group* invite is public |
| Address | "Pattabiraman Street, near Maruti Hospital, Trichy" | 2023 third-party listing. **TO-CONFIRM**: no door number, pin code or map pin |
| Hours, email, Google Maps | — | **Missing** |
| Reach | about 33.4K IG followers, 346 posts | IG (2 Dec 2026) |
| Brands seen | KTM (RC 200/125/390, Duke 200/250/390), Yamaha (R15 V3/V4, MT-15), Bajaj (NS200, Pulsar 220, RS200, Dominar 400), Royal Enfield (Classic 350/500, Himalayan 411, Interceptor 650), Kawasaki (KLX) | IG posts |
| Services | Sales (certain). "Service" is on the logo. Finance is implied by "Down payment ₹X" captions. Exchange, RTO and insurance are **not found** | IG |
| Palette (from logo) | black `#040404`, chrome `#D5D5D7`, gunmetal `#6F6564`, orange `#E86A22`, blue `#055198` | Logo |

Research notes live on the build box only, not in the repo:
- `/workspace/bike-showroom/client/client.md`
- `/workspace/bike-showroom/research.md` (the Cars24 IA study)
- `/workspace/bike-showroom/client/{posts,carousel,selected}` (the client's photos)

---

## 3. Hard rules (do not break)
1. **Logo is the client's file, used unaltered** (only resized): `public/logo-{128,256,512}.webp`, with the original at `public/logo-original.jpg`. No redraws and no AI upscaling of the logo.
2. **No prices or down payments shown** until the client says so (`BRAND.showPrices = false`). Cards say "Call for price".
3. **No invented promises.** No warranty, inspection points, returns or guaranteed loans. Unconfirmed services have `confirmed: false` and display "To be confirmed".
4. **Sample data stays labelled**: there is a ribbon plus "Sample" tags while `BRAND.demo = true`.
5. **Number plates are blurred** in every photo and film frame. Apply the same treatment to any new photo (`scripts/blur_plates.py`, or the `PLATES` boxes in `scripts/build_film2.py`).
6. **Supabase: publishable/anon key only in the client.** Never commit a service-role key, an `HF_TOKEN` or any other secret, and never print them in logs or chat. RLS is on for every table.
7. **Deploy** = `npm run deploy`, which builds `gh-pages` with `.nojekyll` and **no CNAME**. No force push.
8. **Bookings in tests are mocked** (`page.route("**/rest/v1/bookings**")`). Tests must never write to the real database.
9. Use the client's own photos only, with plates blurred and Instagram text removed. Copy no Cars24 code, text or imagery.
10. Working preferences of the owner (Riyaz):
    - Send the **live link only**: no screenshots in reports.
    - Give **ETAs and times in IST**.
    - Commit and push as you go.
    - Make no purchases.
    - Every report states the commits, the live URL and what changed.

---

## 4. Tech stack
- **Vite 8 multi-page app + TypeScript 7**, no framework. `base: "./"` so it works under `/chozhanadu-bikes/`.
- **Lenis** for smooth wheel scrolling on desktop; native touch scrolling on phones (`syncTouch: false`). GSAP was removed in v4.
- **Supabase**:
  - Public stock is read with plain `fetch` against REST (`src/lib/data.ts`).
  - `@supabase/supabase-js` is lazy-loaded only for auth, bookings, wishlist and admin (`src/lib/sb.ts`).
- Self-hosted fonts in `src/assets/fonts`: Oswald (display) and Outfit (body).
- **Playwright 1.65**, with Android projects 360×800, 390×844, 412×915, landscape 915×412 (Pixel 7 touch emulation) and desktop 1440×900.
- Image and film pipeline (Python, run on the build box, not part of the site build):
  - numpy, OpenCV and Pillow (AVIF support)
  - onnxruntime running Real-ESRGAN x2plus fp16 ONNX
  - rembg with BiRefNet (`birefnet-general-lite`) for cut-outs

## 5. Commands
```bash
git clone https://github.com/riyazzen369/chozhanadu-bikes.git && cd chozhanadu-bikes
npm install
npx playwright install chromium        # first time only
npm run dev                            # local dev (vite)
npm run gen                            # regenerate the 13 HTML shells from scripts/gen-pages.mjs
npm run build                          # gen + tsc --noEmit + vite build → dist/
npm run preview                        # serve dist/ on :4391
npm test                               # Playwright (starts its own preview on 127.0.0.1:4391)
npx playwright test --workers=6        # faster; 195 tests (194 pass + 1 desktop skip)
npm run deploy                         # build → gh-pages (adds .nojekyll, removes CNAME, normal push)
```
Mobile Lighthouse (optional):
```bash
npx lighthouse <url> --chrome-flags="--headless=new"
```
Last results on the live site, Lighthouse 12, mobile:

| Page | Perf | A11y | Best practices | SEO |
|---|---|---|---|---|
| Home | 95 | 100 | 100 | 100 |
| Buy | 90 | 100 | 100 | 100 |
| Bike | 93 | 100 | 100 | 100 |
| Sell | 99 | 100 | 100 | 100 |
| Service | 97 | 100 | 100 | 100 |

## 6. Folder structure (key files)
```
index.html … 404.html      GENERATED shells (13). Edit scripts/gen-pages.mjs, not these.
vite.config.ts             MPA inputs = every root *.html; base "./"
playwright.config.ts       5 projects; preview server on 127.0.0.1:4391
src/config.ts              BRAND: name, phones, WhatsApp, address, flags (demo/showPrices/sellEstimate), services, finance, Supabase URL + publishable key
src/pages/<page>.ts        one per page; renders into <main id="main"> and calls mountLayout()
  home.ts                  film player (tiers, decode window, one-gesture autoplay) + home sections
  buy.ts                   chip filters (bottom sheet on phones), sort, URL state
  bike.ts                  gallery (snap + counter), specs, CTAs, visit/price sheets, enquiry, EMI, sticky CTA
  sell.ts service.ts finance.ts locations.ts about.ts faq.ts login.ts wishlist.ts admin.ts notfound.ts
src/lib/
  layout.ts                header, full-screen menu sheet, footer, WhatsApp FAB (desktop), phone action bar .m-bar, toasts, scroll reveals
  data.ts                  getBikes() (REST + sessionStorage cache, demo fallback), pic() <picture> AVIF/WebP srcsets
  forms.ts                 contactFields, slotPicker, wireForm (inline validation, Supabase insert, offline queue + WhatsApp), sheet(), swipeToClose()
  card.ts emi.ts wishlist.ts sb.ts format.ts types.ts demo-bikes.ts
src/styles/                base.css (tokens, components, mobile polish), home.css (film), pages.css
public/
  film/{p,l,ph,lh}/NNN.{avif,webp} + manifest.json   film frames (see §7)
  images/bikes/<id>-<n>-{600,1080,1600,2160}.{avif,webp}   listing/gallery photos (Real-ESRGAN x2 masters)
  logo-*.webp logo-original.jpg og.jpg (2400×1260) favicon-64.png apple-touch-icon.png robots.txt sitemap.xml .nojekyll
supabase/schema.sql        snapshot of the live schema + RLS
supabase/seed-demo-bikes.sql, scripts/seed-sql.mjs   demo stock seed
scripts/                   deploy.sh, gen-pages.mjs, film + image pipeline (§7), blur_plates.py, masks.py
film-src/                  compact film source pack (plates blurred), NOT deployed (§7)
tests/site.spec.ts         the whole Playwright suite
```

---

## 7. The home film pipeline

### What the visitor sees
- The film is one full-screen canvas at the top of the home page, with the intro caption and logo.
- **One gesture plays the whole film**: swipe up, one wheel notch, ↓/PgDn/Space/End, or tapping "Swipe up".
- It autoplays all **91 frames** in about 5.2 s on phones (5.6 s on desktop) with eased timing that never stalls.
- Scrolling is **locked** while it plays (`html.film-lock`, Lenis stopped, `touch-action:none` on the film while idle/playing).
- It holds 0.9 s on the RC 200 finale with "Find your next ride." and Buy/Sell/Service buttons. Then it **glides to `#after-film`** ("What do you need?"), with the "In the showroom / Latest bikes" section after it.
- Scrolling back to `scrollY 0` resets it to frame 0 so it can replay.
- `prefers-reduced-motion`: there is no autoplay. The finale is shown still and scrolling is normal.
- Gesture listeners are attached to the film and header only, so the rest of the page keeps passive scrolling.

### Shot list (v5, `scripts/build_film_v5.py`)
Zoom is 1 = frame filled by the photo. Every shot except the finale is a slow push-in with focal drift and 5-frame crossfades (`XF=5`, with a dip to black). The focal point `f` is a fraction of the source photo.

| # | Shot | Frames | Zoom | Focal start → end | Source |
|---|---|---|---|---|---|
| s1 | Himalayan 411 dark-showroom ignition reveal (exposure ramps up) | 18 | 1.16→1.46 | (.50,.66)→(.50,.64) | `film/src_up/s1.png` |
| s2 | Interceptor close-up (headlamp/engine) | 14 | 1.18→1.44 | (.45,.53)→(.40,.49) | s2 |
| s3 | Interceptor tank badge | 13 | 1.14→1.38 | (.44,.52)→(.52,.50) | s3 |
| s4 | Interceptor detail | 12 | 1.12→1.36 | (.58,.56)→(.53,.56) | s4 |
| s5 | Interceptor wheel (darkened top) | 12 | 1.10→1.34 | (.55,.64)→(.58,.72) | s5 |
| r15 | Yamaha R15, front 3/4 | 12 | 1.55→1.85 | (.60,.70)→(.66,.69) | `film/src_up/r15.png` |
| duke | KTM Duke (source labelled Duke 250), headlamp + orange front wheel | 12 | 2.05→2.40 | (.66,.76)→(.70,.75) | `duke.png` |
| mt15 | Yamaha MT-15, front 3/4 | 12 | 1.50→1.80 | (.62,.66)→(.68,.65) | `mt15.png` |
| s6 | **RC 200 studio finale: wide, fully visible** (pull-back 1.9→1.0, ungraded) | 26 | 1.9→1.0 | (.70,.62)→(.50,.58) | `film/src/s6_studio_v3_{p,l}.png` |

Each frame gets a low-key night grade (orange highlights, cool shadows), a moving light sweep, procedural floor smoke and a vignette. The finale still is not graded.

### Outputs and tiers
- `public/film/p` (720×1280) and `l` (1440×810) are the standard tier.
- `public/film/ph` (1080×1920) and `lh` (1920×1080) are the hi tier.
- Every frame is `.avif` (q46–52) and `.webp` (q70–76). The sets are about 2.5–4.6 MB of AVIF each.
- `manifest.json`: `count`, `p/l/ph/lh` sizes, `formats:["avif","webp"]`, the `shots` list and a per-orientation **safe box**:
  - p: x .15–.85, y .46–.88
  - l: x .22–.78, y .30–.96
- `home.ts` draws "cover" but shrinks or offsets so the safe box (the finale bike) is never cropped from 360 px phones to wide desktops. It exposes `canvas.dataset.{frame,safe,fmt,tier}` for tests.
- **Tier choice**: hi when `deviceMemory ≥ 6` (or unknown), at least 6 cores, no Save-Data/2g/3g, and a dense enough screen; otherwise std.
  - Frames are fetched as blobs and decoded with `createImageBitmap`, off the main thread.
  - The hi tier keeps a sliding window of 30 decoded frames (bitmaps behind it are closed); std keeps all of them.
  - Devices with `deviceMemory < 4` fall back to `<img>.decode()`.

### Sources and the upscale step
- **Originals** are the client's Instagram photos, 1440 px wide: `/workspace/bike-showroom/client/selected/{film,listing}`.
- **Compact source pack in the repo**: `film-src/`, plates blurred. It mirrors the build working dir:
  - `film-src/film/src/s1–s5.jpg`: film close-up sources, already plate-safe.
  - `film-src/film/src/s6_studio_v3_{p,l}.png`: the clean RC 200 studio stills.
  - `film-src/v2/src/*.jpg` and `film-src/v2/masks/*.birefnet-general-lite.png`: photos and BiRefNet masks for the Himalayan, MT-15, Interceptor, R15, NS200, Duke 250 and RC 200 cut-outs.
- **Build working dir on the box**: `/workspace/chozhanadu-work/`, with `film/src`, `film/src_up` (x2 masters), `v2/`, `up4/` (x2 masters of the bike + listing photos) and `film/out*`.
- **Upscale**: Real-ESRGAN **x2plus**, fp16 ONNX, CPU, 256 px tiles with 16 px padding.
  - The model file on the box is `/workspace/rideback-work/models/realesrgan-x2plus-fp16.onnx`.
  - To rebuild it, convert `RealESRGAN_x2plus.pth` from the xinntao/Real-ESRGAN v0.2.1 release to ONNX.
  - x2 was used, not x4, because every source is already 1440 px wide and only the x2 model is installed.
- **Rebuild steps**. Run from a working dir laid out like `film-src/`, with the scripts copied in and the v2 scripts placed in `v2/`:
  1. `python upscale_src.py s1 s2 s3 s4 s5` → `film/src_up/` (or `upscale_pool.py in out …` with 4 workers).
  2. `python upscale_pool.py v2/src/D_r15.jpg up4/D_r15.png …` for the R15, Duke and MT-15 sources.
  3. `python prep_v5.py` → `film/src_up/{r15,duke,mt15}.png`. This blurs the plates (`PLATES` boxes ×2) and masks the Instagram caption band.
  4. `JOBS=8 python build_film_v5.py film/out5` renders all four tiers plus the manifest; copy them to `public/film/`.
  5. Optional:
     - `v2/studio_v3.py` re-renders the RC 200 studio finale still (BiRefNet cut-out, contact shadow, reflection).
     - `v2/stills_v4.py` renders the cut-out stills used in v4.
     - `masks.py` regenerates the BiRefNet masks (rembg).
- **Listing photos**: `upscale_pool.py` produces 2160 px masters from the plate-blurred 1080 squares. `scripts/encode_listing.py` writes `-600/-1080/-1600/-2160` `.avif` + `.webp` and `og.jpg`. Cards and the gallery use `pic()` in `data.ts`: `<picture>` with an AVIF source plus a WebP `<img>` and real `sizes`.
- **Older pipelines kept for reference**:
  - `build_film_v3.py`: the original 75-frame flow.
  - `build_film_v4.py`: v4 with cut-out stills.
  - `build_film2.py`: the 7-bike cut-out film; its helpers are used by `studio_v3`/`stills_v4`.

---

## 8. Pages and flows
| Page | What it does |
|---|---|
| `index.html` (home) | Film (above), then "What do you need?" quick actions (Buy, Sell, Service, Finance), "In the showroom / Latest bikes" (6 cards), brands, how it works, visit panel, Instagram band. The phone action bar appears after the film. |
| `buy.html` | Grid of bikes. Filters are chip groups (brand, engine cc, model year, km, type), shown in a **bottom sheet on phones** (badge count, "Show N bikes", swipe-down/Esc/backdrop to close) and inline on desktop. Sort select. Filters are kept in URL params (`?brand=KTM`). Wishlist hearts. |
| `bike.html?id=<id>` | Swipe gallery (scroll-snap, "1 / N" counter, dots, desktop thumbs), specs, highlights, Call / WhatsApp, "Book a visit / test ride" (bottom sheet + day/time slot chips), "Ask price & down payment", enquiry form, indicative EMI calculator, more bikes, sticky mobile CTA (Call · WhatsApp · Book visit). |
| `sell.html` | Bike details (reg no, brand, model, year, km, owners, condition, loan) plus a showroom-visit slot → `sell_inspection` booking. No online price estimate (`sellEstimate:false`). |
| `service.html` | Service booking (slot) plus call-back requests for finance, exchange, RTO and insurance. The last three show "To be confirmed". |
| `finance.html` | EMI calculator (rate 8–26%, default 12%; tenures 12–36 months), indicative only, plus a call-back form. |
| `locations.html` | Address (marked to-confirm), phones, WhatsApp, map search link. |
| `about.html`, `faq.html` | Brand story from public facts; FAQ accordions. No invented promises. |
| `login.html` | Supabase Auth: email + password (sign in / create account) or magic link. |
| `wishlist.html` | Saved bikes. localStorage for guests, synced to the `wishlist` table when signed in. |
| `admin.html` | Gated by `is_admin()`. Bookings inbox (status updates, type filter) and bikes CRUD (add/edit/hide/delete; images are paths or URLs). |
| `404.html` | Not found. |

**Every form** (`wireForm`):
- **Fields:**
  - Phone: `type=tel`, `inputmode=tel`, `autocomplete=tel-national`, Indian-mobile pattern.
  - Email: `inputmode=email`.
  - Numbers: `inputmode=numeric`.
  - All fields use 16 px text (no iOS zoom) and set `enterkeyhint`.
- **Validation** shows inline on blur and updates live while the user fixes the field.
- **Submit** inserts into `bookings` with the anon key.
- **Success** shows a "Request received" card with a reference `CB-XXXXXX` and a "Confirm on WhatsApp" link.
- **If Supabase is unreachable**, the request is queued in `localStorage["rb-pending"]` and the pre-filled WhatsApp link is offered.

**Mobile UX** (layout.ts / base.css):
- Full-screen menu sheet.
- Thumb action bar (Call · WhatsApp · Browse/Sell).
- All tap targets ≥ 44 px; safe-area insets on the header, bars and sheets.
- Press feedback; reveals only below the fold.
- Cross-page view transitions.
- `main{min-height:100svh}` keeps CLS near 0.
- Reduced motion turns all of it off.

---

## 9. Supabase
- **Project:** dashboard name **rideback-motors** (left over from an earlier project name; rename it in Settings → General if wanted), ref **`yswtqtranjfpkpxmioyq`**, URL `https://yswtqtranjfpkpxmioyq.supabase.co`, region ap-south-1.
- **Where the anon key lives:**
  - There are **no env vars** and no `.env`.
  - The publishable (anon) key is committed in `src/config.ts` → `BRAND.supabase.key`, with the URL in `BRAND.supabase.url`. It is designed to be public; RLS protects the data.
  - To move it to env vars, use `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` and read them through `import.meta.env` in `config.ts`.
  - **Never** add the service-role key anywhere in this repo or in the client.
- **Tables** (`supabase/schema.sql`):
  - `admins(user_id → auth.users)`.
  - `bikes(id text pk, brand, model, variant, body, year, km, price (0 = call for price), fuel, cc, city, owners, color, rto, insurance_valid_till, images text[], highlights text[], inspection jsonb, status available|reserved|sold|hidden, is_demo, timestamps)`.
  - `bookings(id uuid, kind test_ride|reserve|sell_inspection|service|rto|insurance|finance|contact|exchange|enquiry, bike_id, name, phone (checked), email, city, slot_date, slot_time, details jsonb (<4 KB), status new|contacted|confirmed|done|cancelled, user_id default auth.uid(), created_at)`.
  - `wishlist(user_id, bike_id) pk`.
- **Function:** `public.is_admin()`. It is SECURITY DEFINER with an empty search_path and answers only "is the current user an admin"; it is used inside RLS.
- **RLS policies** (on for all four tables):
  - `admins_self_read`.
  - `bikes_public_read`: non-hidden rows, or admin.
  - `bikes_admin_insert/update/delete`.
  - `bookings_public_insert`: anon/auth, only with `status='new'` and your own or a null `user_id`.
  - `bookings_read`: admin, or your own rows.
  - `bookings_admin_update/delete`.
  - `wishlist_own_read/insert/delete`.
- **Seed:** 7 demo bikes (`supabase/seed-demo-bikes.sql`, generated by `scripts/seed-sql.mjs`). The live table currently returns them.
- **Promote the owner to admin** after they sign up on `login.html`:
  ```sql
  insert into public.admins (user_id) select id from auth.users where email = 'OWNER_EMAIL';
  ```
- **Auth settings to do:**
  - Authentication → URL Configuration: set Site URL = the live URL and add it to Redirect URLs.
  - Add custom SMTP; the default Supabase mailer is rate-limited.

---

## 10. Feedback and decisions log (chronological, 2 Dec 2026, IST)
1. **~02:30–03:15**:
   - **Brief:** a Cars24-style used-bike showroom website with a cinematic scroll film on the home page.
   - A **HOLD** came first. Then the client was identified as Chozhanadu Bikes, Trichy, and researched (Instagram via Apify, Threads, YouTube); see `client.md` and `research.md`.
   - **Approval** to build, with rules: no prices, no invented promises, an unaltered logo, blurred plates, the anon key only, gh-pages with no CNAME.
2. **~03:20**: Steer: a **new repo** `riyazzen369/chozhanadu-bikes`, committed and pushed continuously. Scaffold → assets → all pages → tests → docs by 03:50.
3. **t101u, ~05:00–05:48**:
   - "Fix the patches in the bike and add more bike photos; keep it aligned and visible."
   - Done: re-cut with BiRefNet plus edge refinement, a 7-bike film (v2), the safe box, captions below the nav and the wordmark fix.
4. **t102u, ~06:00–06:22**:
   - "Get back to the previous slides flow in the bike scene."
   - Done: restored the original 75-frame flow (Himalayan → Interceptor → RC 200) while keeping the clean RC 200 cut-out, shadow and centring. Decision: when they conflict, the old flow wins and the fixes go on top.
5. **t103u, ~06:22–06:32**:
   - "Upscale the film images (Real-ESRGAN), AVIF/WebP, smooth on mid-range Android."
   - Done: x2 sources, AVIF + WebP, ImageBitmap decode, no canvas reallocations.
6. **t104u, ~06:35–06:48**:
   - "Make it smooth for mobile UI/UX."
   - Done: the full mobile pass (§8), Lighthouse 90–99 for performance and 100 for a11y, best practices and SEO, and the REST stock read.
7. **t105u, ~06:53–07:08**:
   - "Add 3 more different bikes, upscale all images, one scroll/swipe must finish the film, then 'What do you need' and the showroom."
   - Done:
     - One-gesture autoplay with scroll lock and a glide.
     - R15, Duke and MT-15 added.
     - x2 upscales of all listing photos and the og image.
     - Hi-res film tier.
   - The NS200 was rejected because its cut-out background showed a blob artefact.
   - The client's photos have no Duke 390, Classic 350 or Dominar. The Duke source is labelled "Duke 250".
8. **t106u, ~07:11–07:16**:
   - "Some images look wide; keep the last RC bike wide, the rest aesthetic zoomed like smooth cinema."
   - Done: film v5, with tight push-ins from the x2 masters and the RC 200 finale wide.
9. **t107u, 07:23**: this handover.

**Standing preferences:** live link only (no screenshots), ETAs and times in IST, commit and push as you go, report the commits, the live URL and the changes, never print secrets, no purchases.

---

## 11. Pending items, client questions, known limits
**Client must confirm or supply:**
1. Exact address, Google Maps pin and opening hours.
2. Which phones to publish (97918 67693 / 90038 68484 / 93614 94043) and the WhatsApp business number (`whatsappConfirmed:false`).
3. Real stock. Then set `BRAND.demo=false`, mark rows `is_demo=false`, and add bikes in Admin.
4. Whether prices may be shown. If yes, set `showPrices:true` and fill in `price`.
5. Which services are real: exchange, RTO transfer, insurance, finance partners and terms; any warranty or inspection promises.
6. A transparent PNG or vector logo, and written consent to use their Instagram photos.
7. The admin email, so the SQL in §9 can be run.
8. A domain (if they want one, add it in Settings → Pages; this is the only time a CNAME should appear) and Tamil copy preference.

**Known limits / next ideas:**
- Admin has no image upload yet; images are paths or URLs. Supabase Storage upload is a natural next step.
- Bookings send no notification (SMS/email/WhatsApp). Add a Supabase webhook or Edge Function later.
- Public stock is cached per browser-tab session (`sessionStorage["cb-bikes-v1"]`). A stock change in admin shows in a tab only after it is reopened. Switch to stale-while-revalidate if needed.
- Buy-page LCP is about 3.1 s on mobile Lighthouse, because the first photo waits for the stock request. Options: SSR-ish prerender of demo stock, or preload the first card image.
- The Sell page has CLS of about 0.03, probably from the font swap; fallback `size-adjust` would fix it.
- The upscaled film masters and the Real-ESRGAN model are on the build box, not in git. The repo has the compact `film-src/` pack and the scripts to regenerate them (§7).
- Supabase Auth Site URL / redirect URLs and custom SMTP are not configured yet (§9).
- The Supabase dashboard project is still named "rideback-motors".

---

## 12. Ready-to-paste starter prompt for Claude
```
You are continuing the Chozhanadu Bikes website (used-bike showroom in Trichy, India).
Repo: https://github.com/riyazzen369/chozhanadu-bikes (main = source, gh-pages = built site).
Live: https://riyazzen369.github.io/chozhanadu-bikes/
First read CLAUDE.md fully (it is the complete handover), then run:
  npm install && npx playwright install chromium && npm run build && npx playwright test --workers=6
and confirm everything passes before changing anything.

Hard rules: client logo unaltered; no prices/down payments shown (BRAND.showPrices=false);
no invented promises (warranty, inspection, returns, guaranteed loans); sample stock stays labelled
while BRAND.demo=true; blur number plates in every photo/frame; Supabase publishable/anon key only,
never a service-role key or any secret, never print secrets; RLS stays on; tests mock booking inserts;
deploy only with `npm run deploy` (gh-pages, .nojekyll, no CNAME, no force push).
Home film: one gesture autoplays all frames to the wide RC 200 finale, then glides to #after-film
("What do you need?"); keep that behaviour and the safe-box framing unless I ask otherwise.

Working style: commit and push to main as you go with clear messages; after each change run the
Playwright suite (Android 360/390/412/landscape + desktop) and redeploy; report the commit hashes, the
live URL and what changed. Give times/ETAs in IST. No screenshots, live link only. No purchases.

My next request is: <describe what you want next>
```
