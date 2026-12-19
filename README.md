# MODULOS — An Independent Digital Company

Working website source for **modulos.in**. The tree contains the name-first MODULOS identity, public company and service pages, the email/password client portal, Firebase data rules and functions, and the separate NFC business-card admin and data. This release package is source code and assets; it is not a deployment.

## Project map

| Path | Purpose |
|---|---|
| `index.html`, `about.html`, `work.html`, `contact.html`, `support.html` | Company website, in-house work, public contact and support |
| `development.html`, `startup-mvp-development.html` and the other service pages | Development catalogue and startup/MVP project pathway across existing capabilities |
| `blog.html`, `careers.html`, `privacy.html`, `terms.html` | Editorial, careers and policy pages |
| `login.html`, `dashboard.html`, `admin.html` | Email/password client portal and restricted admin dashboard |
| `js/app.js`, `js/app.min.js` | Shared application logic and minified mirror |
| `js/firebase-config.js`, `database.rules.json` | Firebase client configuration and Realtime Database rules source |
| `assets/auth/` | Browser-side disposable-domain blocklist snapshot |
| `functions/` | Firebase Authentication blocking function, dependencies manifest and policy tests |
| `firebase.json`, `PORTAL_AUTH_SETUP.md` | Firebase CLI configuration and deployment prerequisites |
| `nfcbusinesscp/`, `datas/`, `template.html` | Separate NFC business-card panel, data and page template |
| `assets/brand/` | Approved logos, local fonts, motion, social assets, presentation and email signature |
| `assets/creative-library/` | 900 static SVG references, with JSON/CSV indexes; selected icons and a texture are used in normal site UI, with no public gallery |
| `assets/brand/ads/` | Eighteen silent, exact-size motion-ad studies, their posters and a technical manifest |
| `css/brand-upgrade.css` | Founder cards and responsive in-house format-study presentation |
| `images/`, `ads/` | Site imagery and the sample ad creative referenced by the admin UI |
| `sitemap.xml`, `robots.txt`, `llms.txt` | Search-crawler and answer-engine discovery files |
| `scripts/` | NFC helper and brand build, metadata and rendering scripts |

## Brand system

Primary presentation: **MODULOS**. Descriptor: **An Independent Digital Company.** The name leads; the descriptor clarifies the company. Palette, typography, logo variants, motion identity and downloadable supporting files are documented in `assets/brand/BRAND_GUIDE.md`. The brand film, motion banner and 18-format ad-study set are original in-house concepts, not documentary company footage or third-party client work. The Work page contains in-house concept work only and does not claim client outcomes.

## Search and indexing readiness

- Public pages use canonical URLs, unique titles and descriptions, Open Graph/Twitter previews and a sitemap entry.
- Portal, admin and 404 pages are marked `noindex` and are kept crawlable so search engines can read those directives. The separate NFC admin path remains disallowed in `robots.txt`; robots directives are not access control.
- Structured-data asset URLs use the real, case-sensitive filenames in `assets/brand/`. The metadata helper preserves URL paths while standardizing brand text.
- The Blog uses practical guidance and links to primary platform/Google documentation; it does not publish unverified client names, performance figures or results.
- The About page lists the company facts supplied by MODULOS: founded January 1, 2025; based in Ernakulam, Kerala, India; Muhammad Uvesh — Founder; Harsh — Co-Founder; and a 20+ member team. No street address, personal biography or education claim is inferred.
- A sitemap does not force indexing or guarantee rankings. After a future deployment, verify the production domain and sitemap in Google Search Console.

## Motion and interaction

- All embedded videos are configured to autoplay muted, loop inline and retain native controls. Browser autoplay decisions can still override site markup; the implementation respects reduced-motion and data-saver preferences, and keeps posters/controls as a fallback. See [MDN's autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).
- The 18 motion-ad previews use lazy source loading and pause when scrolled well off screen, then resume when visible. Under reduced-motion or data-saver settings, a visitor can choose to play a preview with its native controls.
- A short synthesized UI tap plays only on selected primary calls to action after a visitor click. The footer toggle lets visitors turn it off; the preference is saved locally. No audio starts automatically.

## Local preview and checks

From the repository root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`. Functions checks can be run from `functions/` with `npm run lint` and `npm test`. The Realtime Database rules source is `database.rules.json`; prior emulator validation does not deploy those rules to the live project.

## Portal authentication and deployment

- The main portal exposes Firebase email/password sign-in and signup only. It sends email-verification links and gates dashboard, ticket and contact actions until Firebase reports the account as verified. The NFC admin is separate and retains its existing email/password flow.
- Signup compares email domains with the bundled disposable-domain list. The matching Firebase blocking function also rejects known disposable domains and reserves `admin@modulos.in`, but **server-side rejection is not active until Firebase Authentication with Identity Platform is enabled and that function is deployed and attached as the `beforeUserCreated` trigger**. A browser-only blocklist can be bypassed.
- `database.rules.json` requires a verified Firebase email/password session for protected portal actions and allows the admin data paths only to the exact verified `admin@modulos.in` password account. Deploy rules separately after review.
- No production Firebase settings, rules or functions are deployed by this release. See `PORTAL_AUTH_SETUP.md` before configuring or deploying.
- Existing Google-only Firebase accounts do not qualify under the new portal rules; they need a controlled password-account setup or migration. Public signup is not allowed to claim the admin address.
- Static-site code and Firebase client configuration are public by design; protect data with Firebase rules and rotate any leaked credentials. Historical Git commits contained token-shaped strings; revoke/rotate those credentials and clean repository history through authorized access.
- Root HTML pages load `js/app.js`; `js/app.min.js` is maintained as a minified mirror, but is not currently referenced by root HTML pages.
- `CNAME` contains `modulos.in`; the GitHub Pages publishing source is configured in repository Settings → Pages. No site deployment occurred as part of this handoff.
- Before publishing, preview routes and confirm the deployment source branch, any backend prerequisites, and currently open career roles.

## Release archive

The fresh website ZIP contains the current source, assets, functions manifests/tests and project setup docs. It omits `.git`, installed `node_modules`, generated `outputs/`, Python caches and the one-byte `nfcbusinesscp/admin/Temp` scratch file. Uploading the archive to Drive does not publish the site or guarantee Google indexing or rankings.
