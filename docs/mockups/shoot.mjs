// Throwaway: screenshots the mockup. Run from the repo root: node docs/mockups/shoot.mjs [name-prefix ...]
// With prefixes, only matching shots are re-taken and the rest of screens/ is kept.
import { chromium } from "@playwright/test";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, "screens");
const only = process.argv.slice(2);
const want = (name) => !only.length || only.some((o) => name.startsWith(o));
if (!only.length) fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const base = pathToFileURL(path.join(dir, "index.html")).href;

const pages = ["home", "work", "cv", "contact"];
const themes = ["dark", "light"];
const widths = { 390: 844, 768: 1024, 1440: 900 };
// Variant and state shots (not part of the required set).
const variants = [];
for (const theme of themes) {
  for (const s of ["errors", "sending", "sent", "failed", "limited"])
    for (const w of [390, 1440]) variants.push({ name: `contact-${theme}-${w}-${s}`, q: `form=${s}`, theme, w, page: "contact" });
}
// The CV stack filter, one shot per category (the stack section only), dark theme.
const cats = ["ai-and-automation", "data-and-apis", "languages", "frameworks", "deployment-and-tools", "content-creation", "currently-learning"];
for (const w of [390, 1440]) for (const c of cats)
  variants.push({ name: `cv-stack-dark-${w}-${c}`, q: `stack=${c}`, theme: "dark", w, page: "cv", clip: "#stack" });
// Stack list height, round 7: A reserves the tallest group, B fits the group. Full CV page, Languages pressed.
for (const w of [390, 1440]) for (const h of ["a", "b"])
  variants.push({ name: `cv-height-dark-${w}-${h}`, q: `height=${h}`, theme: "dark", w, page: "cv" });
// No JavaScript: every group listed with its heading.
for (const w of [390, 1440]) variants.push({ name: `cv-stack-dark-${w}-nojs`, q: "", theme: "dark", w, page: "cv", clip: "#stack", js: false });
variants.push({ name: "home-dark-1440-controls", q: "", theme: "dark", w: 1440, page: "home", controls: true });
// First screen only (no full page), to check the fold.
for (const theme of themes) for (const w of [390, 1440])
  variants.push({ name: `home-${theme}-${w}-fold`, q: "", theme, w, page: "home", full: false });

const browser = await chromium.launch();
async function shot({ name, q = "", theme, w, page, controls = false, full = true, clip = null, js = true }) {
  if (!want(name)) return;
  const ctx = await browser.newContext({
    viewport: { width: w, height: widths[w] },
    colorScheme: theme, // the mockup follows the system, as the site will
    reducedMotion: "reduce", // capture the end state of the signature line and reveals
    javaScriptEnabled: js,
  });
  const p = await ctx.newPage();
  const qs = [q, controls ? "" : "shot=1"].filter(Boolean).join("&");
  await p.goto(`${base}${qs ? "?" + qs : ""}#${page}`);
  // No-JS: the hash router cannot run either, so show the requested screen by hand (Playwright's own evaluate still works).
  if (!js) await p.evaluate((id) => document.querySelectorAll(".screen").forEach((el) => (el.hidden = el.id !== "s-" + id)), page);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) console.log(`OVERFLOW ${name}: ${overflow}px`);
  if (clip) {
    // Full viewport width (the strip is full-bleed on phones), the section's height plus 24px either side.
    const b = await p.locator(clip).evaluate((el) => { const r = el.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; });
    await p.screenshot({ path: path.join(out, `${name}.png`), fullPage: true, clip: { x: 0, y: b.y - 24, width: w, height: b.h + 48 } });
  }
  else await p.screenshot({ path: path.join(out, `${name}.png`), fullPage: full });
  await ctx.close();
}

for (const page of pages)
  for (const theme of themes)
    for (const w of Object.keys(widths).map(Number))
      await shot({ name: `${page}-${theme}-${w}`, theme, w, page });
for (const v of variants) await shot(v);

await browser.close();
console.log("done", fs.readdirSync(out).length, "files");
