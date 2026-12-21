# Favicon options

Designer: opus. Preview: `preview.html` (screenshot `preview.png`, Chromium, 2x).

All three are 32-unit SVGs, brand colours only, and switch with `prefers-color-scheme` the same way the site does: light = `#0E0E12` ink + `#0A04BF` lead, dark = `#F6F7F9` ink + `#FF7200` lead. No text in the SVGs; the N is outlined.

| Option | Mark | Source in the identity |
|---|---|---|
| A `option-a.svg` | Heavy N plus the square period | The hero "Nik." N traced from Archivo 800 at 80% width (stems, diagonal and period proportions measured from a 400px render, snapped to the 32 grid) |
| B `option-b.svg` | One loop, a taut run, the end dot | The signature line, cut from three loops to one so the counter stays open at 16px |
| C `option-c.svg` | The period alone, on the baseline | The hero period in the lead colour |

What the preview shows:
- A reads as "N." at 16px in both tabs. On the light tab the blue period is close in value to the near-black N at 16 @1x (blue on black is 1.78); it still separates by hue and shape.
- B holds an open loop at 16px, but at 16 @1x it is a small blur of a squiggle; it needs 32 to read as the signature.
- C is the sharpest at every size but, with the logo swapped, it is a coloured square: it could belong to anyone.

**Recommendation: A, because it is the only one that names Nik and carries the hero's colour logic while staying legible at 16px in both tab themes.**

Open for the builder (not done here, app code untouched):
- The 180 apple touch icon must be a PNG with an opaque background (iOS fills transparency with black). Suggested: the dark tile from the preview (`#0E0E12` ground, off-white N, orange period), exported from option A at 180x180.
- A 32px PNG or `.ico` fallback for browsers that ignore SVG favicons; it cannot switch schemes, so pick the light version.
- The N is a geometric trace of the Archivo glyph, not an extracted outline (no font tooling installed). Nik to confirm it matches the hero closely enough.
