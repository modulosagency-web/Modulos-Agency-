# MODULOS — An Independent Digital Company

Website source for **modulos.in**. This is the latest public GitHub repository snapshot with the MODULOS identity refresh and the focused portal-auth, motion-assets and page-repair update. Existing service pages, client portal, admin panel, Firebase integration, blog/careers pages and NFC business-card panel are retained; the NFC admin remains a separate app.

## Project map

| Path | Purpose |
|---|---|
| `index.html`, `about.html`, `work.html`, `contact.html` | Name-first company website |
| `development.html` and other service pages | Published service catalogue |
| `login.html`, `dashboard.html`, `admin.html` | Email/password client portal and restricted admin dashboard |
| `js/app.js`, `js/app.min.js` | Shared application logic and minified mirror |
| `js/firebase-config.js`, `database.rules.json` | Firebase client configuration and RTDB rules source |
| `assets/auth/` | Browser-side disposable-domain blocklist snapshot |
| `functions/` | Firebase Authentication blocking function and policy tests |
| `firebase.json`, `PORTAL_AUTH_SETUP.md` | Firebase CLI configuration and deployment prerequisites |
| `nfcbusinesscp/`, `datas/` | Separate NFC business-card panel and data |
| `assets/brand/` | Logos, fonts, films, social assets, presentation and email signature |
| `outputs/portal_auth_motion_update/` | Current auth, route, media and regression QA handoff |
| `outputs/brand_refresh_qa/` | Brand-refresh source inventory, integrity manifests and updated QA handoff |
| `outputs/portal_auth_motion_update/` | Current authentication, route, media and regression QA handoff |
| `scripts/` | NFC helper and brand build/metadata/render scripts |

## Brand system

Primary line: **MODULOS — An Independent Digital Company.** Palette, typography, logo variants, motion identity and downloadable supporting files are documented in `assets/brand/BRAND_GUIDE.md` (the former public Brand Kit page has been retired). The brand film and motion banner are original motion design, not documentary company footage. Work page examples are in-house only; no client outcomes are claimed there.

## Local preview

From the repository root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`. The Firebase security rules source is `database.rules.json`; it has been validated with the Realtime Database Emulator, but that does not deploy rules to the live project.

## Portal authentication and deployment

- The main portal exposes Firebase email/password sign-in and signup only. It sends email-verification links and gates dashboard, ticket and contact actions until Firebase reports the account as verified. The NFC admin is separate and retains its existing email/password flow.
- Signup compares email domains with the bundled disposable-domain list. The matching Firebase blocking function also rejects known disposable domains and reserves `admin@modulos.in`, but **server-side rejection is not active until Firebase Authentication with Identity Platform is enabled and that function is deployed and attached as the `beforeUserCreated` trigger**. A browser-only blocklist can be bypassed.
- `database.rules.json` requires a verified Firebase email/password session for protected portal actions and allows the admin data paths only to the exact verified `admin@modulos.in` password account. Deploy rules separately after review.
- No production Firebase settings, rules or functions have been changed or deployed during this update. See `PORTAL_AUTH_SETUP.md` before configuring or deploying.
- Existing Google-only Firebase accounts do not qualify under the new portal rules; they need a controlled password-account setup or migration. Public signup is not allowed to claim the admin address.
- Static-site code and Firebase client configuration are public by design; protect data with Firebase rules and rotate any leaked credentials. Historical Git commits contained GitHub-token-shaped strings; revoke/rotate those credentials and clean history through authorized repository access.
- Root HTML pages load `js/app.js`; `js/app.min.js` is maintained as a minified mirror, but is not currently referenced by root HTML pages.
- `CNAME` contains `modulos.in`; the actual GitHub Pages publishing source is configured in repository Settings → Pages. No site publication occurred in this task.
- `sitemap.xml`, `robots.txt`, canonical URLs and metadata are in the repository root.
- Before publishing, preview all routes and confirm the deployment source branch and any backend requirements.
