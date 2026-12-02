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
    await expect(page.locator(".wa-fab")).toBeVisible();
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
  // end headline sits clearly below the nav
  const h2 = await page.locator('[data-cap="end"] h2').boundingBox();
  expect(h2!.y).toBeGreaterThanOrEqual(headBottom + 8);
  // scrolling past the film: header turns solid so the headline never shows through it
  await scrollBy(300);
  await expect(page.locator(".site-header")).toHaveClass(/is-solid/);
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
