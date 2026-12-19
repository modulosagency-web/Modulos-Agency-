# MODULOS — Brand System v1

**Primary presentation:** `MODULOS`  
**Descriptor:** “An Independent Digital Company.”  
**Brand principle:** The name leads. The descriptor clarifies; it does not replace the name with an agency category.

## Identity

- **Primary wordmark:** uppercase `MODULOS`, Manrope ExtraBold (800), deliberate tracking, with one small signal tile. Use the vector file `logos/modulos-wordmark.svg`.
- **Primary symbol:** the supplied handwritten M (`logos/modulos-symbol-blue.png`). This refresh preserves the existing recognizable mark rather than discarding it. A white reverse is provided for dark surfaces.
- **Primary lockups:** `logos/modulos-lockup.svg` on light surfaces and `logos/modulos-lockup-reversed.svg` on dark surfaces.
- **Clear space:** keep at least the width of the signal tile clear around a lockup. Do not stretch, recolour, add effects to, or separate the original M mark from its proportions.

## Colour palette

| Token | Hex | Use |
|---|---|---|
| MODULOS Cobalt | `#0047B3` | Primary mark, links and focused brand accents; continues the existing identity. |
| Electric Blue | `#2B6DF6` | Secondary interactive accent and motion light. |
| Ink | `#10141D` | Wordmark, headings and high-contrast text. |
| Night | `#07111F` | Cinematic/dark brand surfaces. |
| Paper | `#F5F4EF` | Warm light canvas. |
| White | `#FFFFFF` | Reversed logo and contrast. |
| Signal Lime | `#D8FF68` | Small highlight tile only; not body text or a large background. |
| Slate | `#687181` | Supporting copy. |

## Typography

- **Manrope** is the brand family. Local weights 400, 600, 700 and 800 are bundled with the included SIL Open Font License.
- Use weight 800 for the name/short headlines, 600–700 for navigation and labels, 400–600 for readable body copy.
- Keep line lengths short, use sentence case for supporting copy, and keep `MODULOS` uppercase wherever it is a logo/brand signature.

## Motion identity

- A small set of square “modules” assembles, aligns or passes a signal tile to introduce a scene.
- Ease into place; allow a short settled hold; resolve to the name once. Avoid constant pulsing, logo spam, noisy glitch effects, fake dashboards and fabricated people or footage.
- Motion should work without sound and respect reduced-motion preferences. Website videos are muted, configured to autoplay and loop inline, and retain native controls. Browser and data-saver preferences may pause playback. The brand film and ad studies are original motion design, not documentary footage.

## Voice and factual-use rules

- Clear, direct, composed and human; no inflated superlatives or unsupported promises.
- Approved lead line: **“MODULOS — An Independent Digital Company.”**
- Use only services, contact details and company information already published or supplied by the company. Do not add client logos, testimonials, outcome metrics, awards, dates, headcount or location claims without evidence/approval.
- The existing service pages and support/account flows remain in place. The refresh changes presentation, not product or service guarantees.

## Asset map

- `logos/` — lockups, wordmark, favicon and preserved original M marks.
- `video/` — brand-film master, poster and captions; short intro/outro cuts; and the silent 8-second `modulos-motion-banner.mp4` with its poster.
- `ads/` — 18 silent six-second H.264 motion-ad concept studies, format-specific posters, a contact sheet and `FORMAT_INDEX.csv` with dimensions and checksums. See `ads/README.md` for platform-compatibility notes.
- `social/` — editable social template and share-card artwork.
- `presentation/` — editable company presentation template.
- `fonts/` — local Manrope font files and OFL license.
- `brand-system.css` — website tokens, shared brand styling and local typography.

All public-facing media is kept under `assets/brand/` at the repository root so a static-site deployment can serve it without a build step. The separate source/review materials and release outputs are not used as public asset paths.
