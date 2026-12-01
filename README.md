# Chozhanadu Bikes — website

Used-bike showroom site for **Chozhanadu Bikes, Trichy** (Sales & Service).
Live: https://riyazzen369.github.io/chozhanadu-bikes/

- Cinematic scroll-scrubbed home film (canvas frame sequence, GSAP ScrollTrigger + Lenis) made from the showroom's own Instagram photos.
- Buy (filters, sort, wishlist) → bike page (gallery, specs, EMI calculator, visit/test-ride and price/finance requests).
- Sell your bike (details + showroom visit slot), Service / exchange / RTO / insurance enquiries, Finance, Visit us, About, FAQ.
- Supabase: accounts, synced wishlist, bookings inbox and bikes CRUD in `admin.html` (RLS, anon key only).

```bash
npm install
npm run dev        # local dev
npm run build      # generates HTML shells, type-checks, builds to dist/
npm test           # Playwright: Android 390x844 + 412x915 (touch) and desktop
npm run deploy     # builds and publishes dist/ to the gh-pages branch
```

Business details live in `src/config.ts`. See `HANDOVER.md` for what's still to confirm with the client.
