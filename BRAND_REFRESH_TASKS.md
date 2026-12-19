# MODULOS — Name-First Brand Refresh Tasks

**Primary presentation:** **MODULOS** · **Descriptor:** **“An Independent Digital Company.”**  
**Latest source:** public repo `modulosagency-web/Modulos-Agency-`, merged on local branch `arena/brand-refresh`.  
**Truth rule:** no invented company history, reputation, awards, testimonials, client outcomes, or documentary footage. The brand film is motion design.

## Checklist

- [x] **00 — Audit & scope:** existing site routes, shared CSS/JS, app flows and NFC panel audited.
- [x] **01 — Protect source:** pre-refresh snapshot retained; latest public repository snapshot cloned with history before merging.
- [x] **02 — Brand core:** guide, palette/type tokens, preserved M symbol, wordmark/lockups and SVG favicon created under `assets/brand/`.
- [x] **03 — Motion identity:** 18-second motion-design film, poster, captions, intro/outro cuts created and used on site.
- [x] **04 — Supporting assets:** OG/social templates, email signature and editable five-slide presentation created.
- [x] **05 — Website refresh:** name-first homepage, About, Work and Contact integrated; the public Brand Kit route is now retired; detailed Development catalogue and assets retained.
- [x] **06 — Sitemap/metadata:** sitemap, canonical metadata, favicon, manifest, Open Graph/Twitter and JSON-LD aligned; unverified crawler-facing founder claims removed.
- [x] **07 — Integration QA:** page links/assets, nav, contact/auth return, Development catalogue, motion playback and responsive layouts checked.
- [x] **08 — GitHub source merge + Drive handoff:** latest public source merged and packaged as a full repository ZIP for private Google Drive access.
- [ ] **09 — Push to GitHub / publish live:** not completed. GitHub connector/CLI write access is unavailable here. The local branch is not pushed, and live pages remain unchanged until an authorized deployment occurs.

## Merge and verification notes

- Base repository commit: `932b47f` (`main`); full public history (102 commits) downloaded. Working branch: `arena/brand-refresh`.
- Latest source features retained: skip links/accessibility styling, Blog/Careers, PWA support, auth/dashboard/admin, Firebase config/rules, NFC panel/data, service routes, ads and root deployment files.
- Integrated refreshed brand pages/assets and the 36-family Development catalogue with its CSS, JS and illustrations. The contact sign-in return path was updated in the shared app code.
- The local Work page contains the in-house MODULOS identity and 18 format-specific motion-ad concepts; production `/work.html` was still brand-identity-only at the SEO audit date. The pages avoid invented testimonials, client names, metrics, founder biographies and case-study claims. Contact excludes placeholder support-agent profiles.
- Static validation passed for 21 HTML pages, local links/assets, JSON-LD, metadata, manifest icons and all 15 public sitemap URLs. Account-only pages are excluded from the sitemap.
- Baseline browser QA: 21 routes at 320, 390, 768 and 1440 px without horizontal overflow; Contact sign-in return, 36-item Development search and 18-second film playback passed. The current follow-up covers 18 routes, email/password signup and verification, protected portal/admin access, ticket/contact behavior, reduced motion and the separate silent 8-second motion banner. See `outputs/portal_auth_motion_update/FOLLOW_UP_QA.md`.
- Firebase live sign-in/database writes and rule deployment were not performed. A separate follow-up emulator QA validates current database rules; it is not a live service test. PPTX passed package/slide checks but was not visually rendered. Email signature image path still needs live deployment verification.
- The PAT previously pasted in chat was not used and must be revoked; it is not included in the package.
