import { test, expect, type Page } from "@playwright/test";

const PAGES = ["index.html", "buy.html", "bike.html?id=ktm-rc200-2021", "sell.html", "service.html", "finance.html", "locations.html", "about.html", "faq.html", "login.html", "wishlist.html", "admin.html", "404.html"];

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

test("home film scrubs frames with scroll", async ({ page, isMobile }) => {
  await page.goto("index.html");
  const canvas = page.locator(".film-canvas");
  await expect(canvas).toHaveAttribute("data-frame", "0");
  await page.waitForTimeout(1200);
  const filmH = await page.locator(".film").evaluate((e) => e.getBoundingClientRect().height);
  const frame = async () => Number(await canvas.getAttribute("data-frame"));
  const scrollBy = async (dy: number) => {
    if (isMobile) await page.evaluate((d) => window.scrollBy(0, d), dy);
    else await page.mouse.wheel(0, dy);
  };
  for (let y = 0; y < filmH * 0.5; y += 400) { await scrollBy(400); await page.waitForTimeout(60); }
  await expect.poll(frame, { timeout: 8000 }).toBeGreaterThan(20);
  for (let y = 0; y < filmH * 0.4; y += 400) { await scrollBy(400); await page.waitForTimeout(60); }
  await page.waitForTimeout(1500); // let smooth scrolling settle
  // land on the very end of the pinned film (last frame, stage still pinned)
  const delta = await page.evaluate(() => { const f = document.querySelector(".film") as HTMLElement; return f.offsetTop + f.offsetHeight - innerHeight - 4 - scrollY; });
  await scrollBy(delta);
  await page.waitForTimeout(1500);
  await expect.poll(frame, { timeout: 8000 }).toBeGreaterThan(65);
  await expect(page.locator('[data-cap="end"]')).toHaveClass(/live/);
  // the bike's safe box is fully on screen, centred, and below the header
  const vp = page.viewportSize()!;
  // Chromium decodes AVIF, so the lighter AVIF frames are the ones served
  expect(await canvas.getAttribute("data-fmt")).toBe("avif");
  const [x0, y0, x1, y1] = (await canvas.getAttribute("data-safe"))!.split(",").map(Number);
  const headBottom = await page.locator(".site-header").evaluate((e) => e.getBoundingClientRect().bottom);
  expect(x0).toBeGreaterThanOrEqual(0);
  expect(x1).toBeLessThanOrEqual(vp.width);
  expect(y1).toBeLessThanOrEqual(vp.height);
  expect(y0).toBeGreaterThan(headBottom);
  expect(Math.abs((x0 + x1) / 2 - vp.width / 2)).toBeLessThan(vp.width * 0.03);
  // the thumb bar stays out of the way while the film is pinned (never covers the bike)
  if (vp.width < 960) expect((await page.locator(".m-bar").boundingBox())!.y).toBeGreaterThanOrEqual(vp.height - 1);
  // end headline sits clearly below the nav
  const h2 = await page.locator('[data-cap="end"] h2').boundingBox();
  expect(h2!.y).toBeGreaterThanOrEqual(headBottom + 8);
  // scrolling past the film: header turns solid so the headline never shows through it
  await scrollBy(300);
  await expect(page.locator(".site-header")).toHaveClass(/is-solid/);
  if (vp.width < 960) await expect.poll(async () => (await page.locator(".m-bar").boundingBox())!.y + 70, { timeout: 3000 }).toBeLessThanOrEqual(vp.height + 1);
});

test("film frames fit every bike inside the safe box", async ({ page }) => {
  await page.goto("index.html");
  const m = await page.evaluate(() => fetch("film/manifest.json").then((r) => r.json()));
  expect(m.count).toBe(75);
  expect(m.safe.p.x1 - m.safe.p.x0).toBeLessThanOrEqual(0.8);
  expect(m.formats).toEqual(["avif", "webp"]);
  expect(m.shots.length).toBeGreaterThanOrEqual(6);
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
