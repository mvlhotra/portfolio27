# Portfolio

Nik Malhotra's portfolio site, built with Next.js and TypeScript.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Checks

On a fresh checkout, run `npm ci` and `npx playwright install chromium`.

Run `npm run check` to type-check, lint, build for production and run the Chromium smoke tests at desktop (1440×900) and phone (390×844) sizes. Playwright starts and stops the production server on port 3102.

To rerun just the browser tests against the last build, use `npm run test:e2e`.

## Where things live

- `src/app/` holds the pages: home, projects, CV and contact.
- `src/components/SiteNav.tsx` is the top bar.
- `src/app/globals.css` holds all styles.
- `DESIGN.md` is the visual direction. The impeccable skill (in `.claude/`, `.agents/` and `.agent/`) is the anti-slop filter every AI tool working on this repo follows; `npm run detect -- src/` scans the code, and `npm run detect -- http://localhost:<port>/<page>` scans a rendered page, which is the real gate for UI changes.
