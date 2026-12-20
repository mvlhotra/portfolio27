# Brief 001: Project pages

**Owner:** neon
**Branch:** neon/001 (create with `scripts/start-task.sh neon 001`)
**Reviewer:** opus

## Why this matters
The portfolio exists to show hiring managers real, shipped work, explained in depth: the problem, the approach, what broke and the result. The Projects section is the heart of the site. It needs a structure that makes each project easy to skim and easy to grow as projects ship, without ever showing filler or invented results.

## What to build
1. A typed project data module (for example `src/content/projects.ts`) with a `Project` type:
   - Required: `slug`, `title`, `summary` (one or two sentences), `status` (`"In progress"` or `"Shipped"`).
   - Optional sections, each rendered only when present: `problem`, `approach`, `architecture`, `decisions`, `whatBroke`, `results`, `next`, `links` (label + URL), `stack` (list of strings).
2. Seed it with two projects, using only the facts below. Do not add anything else.
   - **Quiet Layer** (`quiet-layer`), status In progress. Summary: a K-beauty skincare store on Shopify, built with Claude Code, with Gorgias connected and its AI Agent set up with a skincare knowledge base and a custom action that recommends a skincare routine. Next: more custom AI Agent actions and automated evaluations of the agent's answers.
   - **Trading Command Center** (`trading-command-center`), status In progress. Summary: a personal trading app Nik built and uses every day, now being made production ready. Leave other sections out.
3. `/projects` lists all projects from the data: title, status, summary, each linking to its detail page. Replace the current hard-coded placeholder project.
4. `/projects/[slug]` detail page: statically generated for every project, page title set per project, unknown slugs return the 404 page. Sections appear in the order listed above, each with a heading, and only when present.
5. On the home page, point the "Currently building" link to `/projects/quiet-layer` and change its text to "Quiet Layer, a K-beauty store with an AI support agent".

## Out of scope
CV and Contact pages, the nav, new visual styles beyond what the project pages need, images, MDX or a CMS, deployment.

## Allowed files
- `src/content/**` (new)
- `src/app/projects/**`
- `src/app/page.tsx` (only the "Currently building" line)
- `src/app/globals.css` (add new, scoped classes only; do not change existing rules)
- `reports/001-neon.md`

## Dependencies
None. Do not add packages.

## Done when
- Both projects show on `/projects` and each detail page renders with only its real content.
- `/projects/does-not-exist` shows the 404 page.
- Follows `DESIGN.md` and antislop (mode: during). No em dashes. No horizontal scroll at 390px wide. Links have visible keyboard focus.
- All checks below pass.

## Checks to run
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
