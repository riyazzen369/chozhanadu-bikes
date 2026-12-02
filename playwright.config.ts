import { defineConfig, devices } from "@playwright/test";
const android = devices["Pixel 7"];
export default defineConfig({
  testDir: "tests",
  timeout: 45_000,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: "http://127.0.0.1:4391/", trace: "off", screenshot: "off" },
  webServer: { command: "npx vite preview --host 127.0.0.1 --port 4391 --strictPort", url: "http://127.0.0.1:4391/", reuseExistingServer: false },
  projects: [
    { name: "android-360", use: { ...android, viewport: { width: 360, height: 800 }, screen: { width: 360, height: 800 } } },
    { name: "android-390", use: { ...android, viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } } },
    { name: "android-412", use: { ...android, viewport: { width: 412, height: 915 }, screen: { width: 412, height: 915 } } },
    { name: "android-landscape", use: { ...android, viewport: { width: 915, height: 412 }, screen: { width: 915, height: 412 } } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
});
