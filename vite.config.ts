import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
const input = Object.fromEntries(readdirSync(".").filter((f) => f.endsWith(".html")).map((f) => [f.replace(".html", ""), resolve(f)]));
export default defineConfig({ base: "./", build: { target: "es2022", assetsInlineLimit: 0, rollupOptions: { input } } });
