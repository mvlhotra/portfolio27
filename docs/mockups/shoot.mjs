// Throwaway: screenshots the mockup. Run from the repo root: node docs/mockups/shoot.mjs
import { chromium } from "@playwright/test";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, "screens");
fs.mkdirSync(out, { recursive: true });
const base = pathToFileURL(path.join(dir, "index.html")).href;

const pages = ["home", "work", "cv"];
const themes = ["dark", "light"];
const widths = { 390: 844, 768: 1024, 1440: 900 };
// Extra variant shots (not part of the required set).
const variants = [
  { name: "home-dark-1440-accentB", q: "accent=b", theme: "dark", w: 1440, page: "home" },
  { name: "home-light-1440-accentB", q: "accent=b", theme: "light", w: 1440, page: "home" },
  { name: "home-dark-390-accentB", q: "accent=b", theme: "dark", w: 390, page: "home" },
  { name: "home-light-1440-toggleHeader", q: "toggle=header", theme: "light", w: 1440, page: "home" },
  { name: "home-dark-1440-controls", q: "", theme: "dark", w: 1440, page: "home", controls: true },
];

const browser = await chromium.launch();
async function shot({ name, q = "", theme, w, page, controls = false, full = true }) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: widths[w] },
    colorScheme: theme,
    reducedMotion: "reduce", // capture the end state of the signature line
  });
  const p = await ctx.newPage();
  const qs = [q, controls ? "" : "shot=1"].filter(Boolean).join("&");
  await p.goto(`${base}${qs ? "?" + qs : ""}#${page}`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) console.log(`OVERFLOW ${name}: ${overflow}px`);
  await p.screenshot({ path: path.join(out, `${name}.png`), fullPage: full });
  await ctx.close();
}

for (const page of pages)
  for (const theme of themes)
    for (const w of Object.keys(widths).map(Number))
      await shot({ name: `${page}-${theme}-${w}`, theme, w, page });
for (const v of variants) await shot(v);

await browser.close();
console.log("done", fs.readdirSync(out).length, "files");
