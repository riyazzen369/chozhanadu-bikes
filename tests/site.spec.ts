import { test, expect, type Page } from "@playwright/test";

const PAGES = ["index.html", "buy.html", "bike.html?id=ktm-rc200-2021", "sell.html", "service.html", "finance.html", "locations.html", "about.html", "faq.html", "login.html", "wishlist.html", "admin.html", "404.html", "used-ktm-bikes-trichy.html", "used-yamaha-r15-trichy.html"];

/** Never write to the real database from tests. */
async function mockBookings(page: Page) {
  await page.route("**/rest/v1/bookings**", (r) => r.fulfill({ status: 201, body: "" }));
}
function watchErrors(page: Page) {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_|favicon/.test(m.text())) errs.push(m.text()); });
  return errs;
}

for (const p of PAGES) {
  test(`loads cleanly: ${p}`, async ({ page }) => {
    const errs = watchErrors(page);
    await page.goto(p);
    await expect(page.locator("h1, .film").first()).toBeVisible();
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, "no horizontal scroll").toBeLessThanOrEqual(1);
    // WhatsApp is always one tap away: floating button on desktop, thumb bar / sticky CTA on phones
    const vw = page.viewportSize()!.width;
    if (vw >= 960) await expect(page.locator(".wa-fab")).toBeVisible();
    else if (p.startsWith("bike")) await expect(page.locator('.sticky-cta a[href^="https://wa.me"]')).toBeVisible();
    else if (!p.startsWith("admin")) await expect(page.locator('.m-bar a[href^="https://wa.me"]')).toBeAttached();
    // header: wordmark fits and never runs under the action icons
    const wm = page.locator(".site-header .wm");
    expect(await wm.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
    const a = (await wm.boundingBox())!, b = (await page.locator(".head-actions").boundingBox())!;
    expect(a.x + a.width).toBeLessThanOrEqual(b.x);
    expect(errs).toEqual([]);
  });
}

test("no prices shown, both phones present", async ({ page }) => {
  await page.goto("buy.html");
  await expect(page.locator(".card").first()).toBeVisible();
  await expect(page.locator(".card").first()).toContainText("Call for price");
  expect(await page.locator("main").innerText()).not.toMatch(/₹\s?\d/);
  const tels = await page.locator('a[href^="tel:"]').evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  expect(tels).toContain("tel:+919791867693");
  expect(tels).toContain("tel:+919003868484");
});

/** One real gesture: a touch swipe up on phones (CDP touch events), one wheel notch on desktop. */
async function gesture(page: Page, isMobile: boolean) {
  const vp = page.viewportSize()!;
  if (isMobile) {
    const cdp = await page.context().newCDPSession(page);
    const x = vp.width / 2, y0 = vp.height * 0.75;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0 }] });
    for (let k = 1; k <= 6; k++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y0 - k * 40 }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else {
    await page.mouse.move(vp.width / 2, vp.height / 2);
    await page.mouse.wheel(0, 120);
  }
}

test("one swipe plays the whole film, then lands on 'What do you need?'", async ({ page, isMobile }) => {
  await page.goto("index.html");
  const canvas = page.locator(".film-canvas");
  await expect(canvas).toHaveAttribute("data-frame", "0");
  const m = await page.evaluate(() => fetch("film/manifest.json").then((r) => r.json()));
  // like a real visitor, swipe once the film is ready (std tier keeps every frame decoded, hi tier a 30-frame window)
  await expect.poll(async () => {
    const need = (await canvas.getAttribute("data-tier")) === "hi" ? 30 : m.count;
    return Number(await canvas.getAttribute("data-decoded")) >= need;
  }, { timeout: 30000 }).toBe(true);
  const vp = page.viewportSize()!;
  await gesture(page, isMobile);
  await expect(page.locator(".film")).toHaveAttribute("data-state", "playing");
  // scrolling is locked while it plays
  expect(await page.evaluate(() => document.documentElement.classList.contains("film-lock"))).toBe(true);
  // it passes through the middle and reaches the RC 200 finale on its own (no further input)
  await expect.poll(async () => Number(await canvas.getAttribute("data-frame")), { timeout: 15000 }).toBeGreaterThan(m.count * 0.4);
  // snapshot the finale in-page the moment it lands (the page moves on by itself shortly after)
  const fin = await page.waitForFunction((last) => {
    const c = document.querySelector<HTMLCanvasElement>(".film-canvas")!;
    if (Number(c.dataset.frame) !== last) return null;
    const end = document.querySelector('[data-cap="end"]')!;
    return { safe: c.dataset.safe!, fmt: c.dataset.fmt, live: end.classList.contains("live"), h2: end.querySelector("h2")!.getBoundingClientRect().top, head: document.querySelector(".site-header")!.getBoundingClientRect().bottom, sy: scrollY };
  }, m.count - 1, { timeout: 9000, polling: "raf" }).then((h) => h.jsonValue());
  expect(fin.sy).toBeLessThan(4); // finale shown in place, before moving on
  expect(["mp4", "webm", "reel"]).toContain(fin.fmt); // phones: animated stills; wide screens: real video (H.264, or WebM where there is none)
  // the full-resolution finale still replaces the last film frame (crisp on every screen)
  await expect.poll(() => canvas.getAttribute("data-hd"), { timeout: 3000 }).toBe("1");
  const [x0, y0, x1, y1] = fin.safe.split(",").map(Number);
  expect(x0).toBeGreaterThanOrEqual(0);
  expect(x1).toBeLessThanOrEqual(vp.width);
  expect(y1).toBeLessThanOrEqual(vp.height);
  expect(y0).toBeGreaterThan(fin.head);
  expect(Math.abs((x0 + x1) / 2 - vp.width / 2)).toBeLessThan(vp.width * 0.03);
  await expect(page.locator('[data-cap="end"]')).toHaveClass(/live/);
  expect(fin.h2).toBeGreaterThanOrEqual(fin.head + 8);
  // then it glides straight into "What do you need?" and unlocks
  await expect.poll(async () => page.locator("#after-film").evaluate((e) => Math.round(e.getBoundingClientRect().top)), { timeout: 6000 }).toBeLessThanOrEqual(2);
  expect(await page.locator("#after-film").evaluate((e) => e.getBoundingClientRect().top)).toBeGreaterThanOrEqual(-2);
  await expect(page.locator("#after-film .eyebrow")).toHaveText("What do you need?");
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains("film-lock"))).toBe(false);
  await expect(page.locator(".site-header")).toHaveClass(/is-solid/);
  if (vp.width < 960) await expect.poll(async () => (await page.locator(".m-bar").boundingBox())!.y + 70, { timeout: 3000 }).toBeLessThanOrEqual(vp.height + 1);
  // the showroom section follows
  await expect(page.locator("#featured .card").first()).toBeAttached();
  // back to the very top resets the film so it can replay
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.mouse.wheel(0, -2000);
  await expect.poll(() => page.locator(".film").getAttribute("data-state"), { timeout: 5000 }).toBe("idle");
  await expect(canvas).toHaveAttribute("data-frame", "0");
});

test("phones: the intro is stills in a ring of 3 slots (no video download), a new bike only fades in once decoded, never a black frame", async ({ page, isMobile }) => {
  test.skip(!isMobile || (page.viewportSize()?.width ?? 0) > (page.viewportSize()?.height ?? 0), "portrait phones only");
  const film: string[] = [];
  page.on("request", (r) => { if (/film\/film-p/.test(r.url())) film.push(r.url()); });
  await page.goto("index.html");
  const canvas = page.locator(".film-canvas");
  await expect(canvas).toHaveAttribute("data-fmt", "reel");
  await expect.poll(async () => Number(await canvas.getAttribute("data-decoded")), { timeout: 30000 }).toBeGreaterThan(80);
  await expect(page.locator(".reel-layer")).toHaveCount(3);
  expect(await page.locator(".reel-layer img").evaluateAll((els) => (els[0] as HTMLImageElement).naturalWidth > 300)).toBe(true);
  await gesture(page, true);
  await expect(page.locator(".film")).toHaveAttribute("data-state", "playing");
  // sample every frame: there is always a fully opaque picture on screen (so no black frame), at most 3 slots exist, and it really moves
  const seen = await page.evaluate(() => new Promise<{ minTop: number; most: number; moved: number; bikes: number }>((res) => {
    let minTop = 1, most = 0, moved = 0;
    const srcs = new Set<string>(), seenT = new Set<string>();
    const t0 = performance.now();
    const f = () => {
      const ls = [...document.querySelectorAll<HTMLElement>(".reel-layer")].filter((l) => getComputedStyle(l).display !== "none");
      most = Math.max(most, ls.length);
      const ops = ls.map((l) => Number(getComputedStyle(l).opacity));
      if (performance.now() - t0 > 250) minTop = Math.min(minTop, Math.max(0, ...ops));
      ls.forEach((l) => { srcs.add((l.firstChild as HTMLImageElement).src); seenT.add(getComputedStyle(l).transform); });
      moved = seenT.size;
      if (performance.now() - t0 < 4200) requestAnimationFrame(f); else res({ minTop, most, moved, bikes: srcs.size });
    };
    requestAnimationFrame(f);
  }));
  expect(seen.minTop).toBeGreaterThan(0.99); // some slot is always fully opaque
  expect(seen.most).toBeLessThanOrEqual(3);
  expect(seen.bikes).toBeGreaterThanOrEqual(5);
  expect(seen.moved).toBeGreaterThan(20);
  await expect(page.locator('[data-cap="end"]')).toHaveClass(/live/, { timeout: 12000 });
  expect(film, "no film video is downloaded on phones").toEqual([]);
});

test("reduced motion: no autoplay, finale shown, page scrolls normally", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto("index.html");
  await expect(page.locator(".film")).toHaveAttribute("data-state", "done");
  await expect.poll(async () => Number(await page.locator(".film-canvas").getAttribute("data-frame")), { timeout: 30000 }).toBeGreaterThan(80);
  await page.evaluate(() => window.scrollTo(0, 600));
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(500);
  await ctx.close();
});

test("film frames fit every bike inside the safe box", async ({ page }) => {
  await page.goto("index.html");
  const m = await page.evaluate(() => fetch("film/manifest.json").then((r) => r.json()));
  expect(m.count).toBeGreaterThanOrEqual(90);
  expect(m.safe.p.x1 - m.safe.p.x0).toBeLessThanOrEqual(0.8);
  expect(m.formats).toEqual(["avif", "webp"]);
  // one shot per distinct bike, then the RC 200 finale: no picture is used twice
  expect(m.shots.length).toBeGreaterThanOrEqual(6);
  const names: string[] = m.shots.map((s: { s: string }) => s.s);
  expect(new Set(names).size).toBe(names.length);
  expect(m.ph.w).toBe(1080);
  expect(m.lh.w).toBe(1920);
});

test("buy filters and URL state", async ({ page }) => {
  await page.goto("buy.html?brand=KTM");
  await expect(page.locator(".card").first()).toBeVisible();
  const n = await page.locator(".card").count();
  expect(n).toBeGreaterThan(0);
  for (const t of await page.locator(".card-brand").allInnerTexts()) expect(t.toUpperCase()).toContain("KTM");
  await page.locator("#reset").click();
  await expect.poll(() => page.locator(".card").count()).toBeGreaterThan(n);
  expect(page.url()).not.toContain("brand=");
});

test("bike detail: gallery, EMI, visit booking", async ({ page }) => {
  await mockBookings(page);
  await page.goto("bike.html?id=ktm-rc200-2021");
  await expect(page.locator("h1")).toContainText("RC 200");
  await expect(page.locator(".gallery-track img").first()).toBeVisible();
  const emi = page.locator('#emi [data-o="emi"]');
  const before = await emi.innerText();
  await page.locator('#emi [data-k="price"]').fill("150000");
  await expect(emi).not.toHaveText(before);
  await page.locator('[data-open="visit"]').first().click();
  const sheet = page.locator(".sheet form");
  await sheet.locator('button[type="submit"]').click();
  await expect(sheet.locator(".field.invalid").first()).toBeVisible();
  await sheet.locator('[name="name"]').fill("Test Rider");
  await sheet.locator('[name="phone"]').fill("9876543210");
  await sheet.locator('button[type="submit"]').click();
  await expect(page.locator(".sheet .done")).toContainText("Request received");
});

test("sell: book an inspection visit", async ({ page }) => {
  await mockBookings(page);
  await page.goto("sell.html");
  await page.selectOption('[name="brand"]', "KTM");
  await page.fill('[name="model"]', "Duke 200");
  await page.fill('[name="km"]', "15000");
  await page.fill('[name="name"]', "Test Seller");
  await page.fill('[name="phone"]', "9876543210");
  await page.locator('#sell button[type="submit"]').click();
  await expect(page.locator("#sell .done")).toContainText("Request received");
});

test("service booking", async ({ page }) => {
  await mockBookings(page);
  await page.goto("service.html#service");
  const f = page.locator("#service form");
  await f.locator('[name="bike"]').fill("Yamaha R15 V3");
  await f.locator('[name="name"]').fill("Test Owner");
  await f.locator('[name="phone"]').fill("9876543210");
  await f.locator('button[type="submit"]').click();
  await expect(page.locator("#service .done")).toBeVisible();
});

test("wishlist persists across pages", async ({ page }) => {
  await page.goto("buy.html");
  await page.locator(".card [data-wish]").first().click();
  await page.goto("wishlist.html");
  await expect(page.locator("#list .card")).toHaveCount(1);
});

test("admin is gated", async ({ page }) => {
  await page.goto("admin.html");
  await expect(page.locator("main")).toContainText(/sign in/i);
});

// ---------- mobile UX ----------
const TAP = 'a.btn:visible, button:visible, .icon-btn:visible, .field input:not([type=radio]):not([type=range]):visible, .field select:visible, .sort select:visible, summary:visible, .foot-grid a:not(.brand):visible, .chip span:visible, .crumbs a:visible, .m-bar a:visible, .drawer-more a:visible';
for (const p of ["index.html", "buy.html", "bike.html?id=ktm-rc200-2021", "sell.html", "service.html", "finance.html", "faq.html", "locations.html", "login.html"]) {
  test(`tap targets ≥44px and 16px form text: ${p}`, async ({ page }) => {
    await page.goto(p);
    await expect(page.locator("h1, .film").first()).toBeVisible();
    await page.waitForTimeout(300);
    const small = await page.locator(TAP).evaluateAll((els) => els.map((e) => {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      if (!r.width || s.visibility === "hidden" || e.closest("[inert], .sheet:not(.open), .fsheet:not(.open)") && !matchMedia("(min-width: 900px)").matches && e.closest(".fsheet")) return null;
      if (e.closest(".gallery-dots")) return r.height >= 44 && r.width >= 24 ? null : `dot ${r.width}x${r.height}`;
      return r.height >= 43.5 && r.width >= 43.5 ? null : `${e.tagName}.${(e as HTMLElement).className} "${(e.textContent || "").trim().slice(0, 24)}" ${Math.round(r.width)}x${Math.round(r.height)}`;
    }).filter(Boolean));
    expect(small).toEqual([]);
    const tiny = await page.locator("input:not([type=radio]):not([type=range]):not([type=checkbox]), select, textarea").evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => (e as HTMLInputElement).name));
    expect(tiny, "inputs < 16px zoom on iOS focus").toEqual([]);
  });
}

test("menu opens as a full-screen sheet and closes", async ({ page }) => {
  await page.goto("buy.html");
  const btn = page.locator(".menu-btn");
  test.skip(!(await btn.isVisible()), "desktop has inline nav");
  await btn.click();
  const panel = page.locator(".drawer.open .drawer-panel");
  await expect(panel).toBeVisible();
  await page.waitForTimeout(400);
  const r = (await panel.boundingBox())!, vp = page.viewportSize()!;
  expect(r.x).toBeLessThanOrEqual(0.5);
  expect(r.width).toBeGreaterThanOrEqual(vp.width - 1);
  expect(r.height).toBeGreaterThanOrEqual(vp.height - 1);
  await expect(page.locator(".drawer nav a").first()).toBeFocused();
  await page.locator(".drawer-close").click();
  await expect(page.locator(".drawer")).not.toHaveClass(/open/);
  await expect(btn).toHaveAttribute("aria-expanded", "false");
});

test("buy filters: chip bottom sheet on phones", async ({ page }) => {
  await page.goto("buy.html");
  await expect(page.locator(".card").first()).toBeVisible();
  const all = await page.locator(".card").count();
  const open = page.locator("#fopen");
  if (await open.isVisible()) {
    await open.click();
    await expect(page.locator(".fsheet.open")).toBeVisible();
    await page.waitForTimeout(350);
    const r = (await page.locator(".fsheet-panel").boundingBox())!, vp = page.viewportSize()!;
    expect(r.y + r.height).toBeLessThanOrEqual(vp.height + 1);
  }
  await page.locator('.fgroup[data-g="brand"] .chip', { hasText: "KTM" }).click();
  await expect.poll(() => page.locator(".card").count()).toBeLessThan(all);
  expect(page.url()).toContain("brand=KTM");
  if (await open.isVisible() || (await page.locator(".fsheet.open").count())) {
    await expect(page.locator("#fapply")).toContainText(/Show \d+ bike/);
    await page.locator("#fapply").click();
    await expect(page.locator(".fsheet")).not.toHaveClass(/open/);
    await expect(page.locator("#fbadge")).toHaveText("1");
  }
});

test("gallery swipes with snap and updates the counter", async ({ page }) => {
  await page.goto("bike.html?id=ktm-rc200-2021");
  const track = page.locator(".gallery-track");
  await expect(track.locator("img").first()).toBeVisible();
  const n = await track.locator("img").count();
  test.skip(n < 2, "single photo");
  expect(await track.evaluate((e) => getComputedStyle(e).scrollSnapType)).toContain("x");
  await track.evaluate((e) => e.scrollTo({ left: e.clientWidth, behavior: "instant" as ScrollBehavior }));
  await expect(page.locator(".gallery-count b")).toHaveText("2");
});

test("forms validate inline and keep the right keyboards", async ({ page }) => {
  await page.goto("sell.html");
  const phone = page.locator('#sell [name="phone"]');
  expect(await phone.getAttribute("type")).toBe("tel");
  expect(await phone.getAttribute("inputmode")).toBe("tel");
  expect(await phone.getAttribute("autocomplete")).toMatch(/tel/);
  expect(await page.locator('#sell [name="km"]').getAttribute("inputmode")).toBe("numeric");
  await phone.fill("12345");
  await page.locator('#sell [name="name"]').focus();
  await expect(phone.locator("xpath=..").locator(".err-msg")).toContainText(/10-digit/);
  await expect(phone).toHaveAttribute("aria-invalid", "true");
  await phone.fill("98765 43210");
  await expect(phone.locator("xpath=..")).toHaveClass(/ok/);
});

for (const p of ["buy.html", "bike.html?id=ktm-rc200-2021", "sell.html"]) {
  test(`no layout shift while loading: ${p}`, async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(p);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.waitForTimeout(1200);
    expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.05);
  });
}

test("bike page: labelled photos, reasons, facts, tabs, share, structured data (all from real fields)", async ({ page }) => {
  const errs = watchErrors(page);
  await page.goto("bike.html?id=ktm-rc200-2021");
  // labelled gallery: the caption follows the photo in view
  await expect(page.locator(".photo-label")).toHaveText("Rear three-quarter");
  await page.locator(".gallery-dots button").nth(1).click();
  await expect(page.locator(".photo-label")).toHaveText("Front fairing close-up", { timeout: 8000 });
  // "why this bike" only lists reasons backed by data; missing facts say "Ask us" rather than guessing
  await expect(page.locator(".reasons li").first()).toHaveText("Single owner");
  await expect(page.locator(".specs")).toContainText("Registration (RTO)");
  await expect(page.locator(".specs")).toContainText("Ask us");
  // on-page tabs reach every section
  const tabs = page.locator(".tabs a");
  await expect(tabs).toHaveCount(5);
  for (const id of ["details", "finance", "enquire", "more-bikes"]) await expect(page.locator("#" + id)).toBeAttached();
  await tabs.nth(2).click();
  // the section lands in the upper half of the screen, clear of the header and the tab bar
  await expect.poll(() => page.evaluate(() => { const t = document.getElementById("finance")!.getBoundingClientRect().top; return t > 100 && t < innerHeight * 0.55; })).toBe(true);
  // share + structured data (no price in it)
  await expect(page.locator("[data-share]")).toBeVisible();
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent() as string);
  expect(ld["@type"]).toBe("Product");
  expect(ld.brand.name).toBe("KTM");
  expect(JSON.stringify(ld)).not.toMatch(/price|offers/i);
  expect(errs).toEqual([]);
});

test("cards show one honest reason line and still no prices", async ({ page }) => {
  await page.goto("buy.html");
  await expect(page.locator(".card .reason").first()).toBeVisible();
  expect(await page.locator("body").innerText()).not.toMatch(/₹\s?\d/);
});

test("search landing pages: crawlable shell, live stock for the brand/model, honest empty state, sitemap", async ({ page, request }) => {
  await page.goto("used-ktm-rc-200-trichy.html");
  await expect(page.locator("h1")).toHaveText("Used KTM RC 200 in Trichy");
  await expect(page.locator("#list .card").first()).toBeVisible();
  const names = await page.locator("#list .card h3").allInnerTexts();
  expect(names.length).toBeGreaterThan(0);
  for (const n of names) expect(n).toContain("RC 200");
  await expect(page.locator("body")).not.toContainText("₹");
  expect(await page.locator('script[type="application/ld+json"]').count()).toBe(2); // breadcrumb + item list
  await page.goto("used-yamaha-bikes-trichy.html");
  await expect(page.locator("#list .empty")).toContainText("No Yamaha");
  await page.goto("buy.html");
  await expect(page.locator('a.chip-link[href="used-ktm-bikes-trichy.html"]')).toBeVisible();
  const sm = await (await request.get("sitemap.xml")).text();
  expect(sm).toContain("used-ktm-rc-200-trichy.html");
  expect(sm).not.toContain("admin.html");
});

test("wide screens: the finale bike is centred and never touches the headline, buttons or phone numbers", async ({ browser }) => {
  for (const [w, h] of [[1920, 1080], [1440, 900], [1366, 768], [1280, 600], [2560, 1300]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("index.html");
    await expect(page.locator(".film-hd.on")).toBeAttached({ timeout: 15000 });
    await page.waitForTimeout(900);
    const r = await page.evaluate(async () => {
      const m = await fetch("film/manifest.json").then((x) => x.json());
      const v = document.querySelector<HTMLElement>(".film-canvas")!.getBoundingClientRect();
      const cap = document.querySelector<HTMLElement>('[data-cap="end"]')!.getBoundingClientRect();
      const b = m.bike.l;
      return { bikeTop: v.top + b.y0 * v.height, bikeBottom: v.top + b.y1 * v.height, bikeMid: v.left + ((b.x0 + b.x1) / 2) * v.width, capBottom: cap.bottom, vh: innerHeight, vw: innerWidth };
    });
    expect(r.bikeTop, `${w}x${h}: bike top clears the text`).toBeGreaterThanOrEqual(r.capBottom + 8);
    expect(r.bikeBottom, `${w}x${h}: bike stays on screen`).toBeLessThanOrEqual(r.vh);
    expect(Math.abs(r.bikeMid - r.vw / 2), `${w}x${h}: bike is centred`).toBeLessThanOrEqual(r.vw * 0.02);
    await ctx.close();
  }
});
