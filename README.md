# MODULOS — An Independent Digital Company

Website source for **modulos.in**. This is the latest public GitHub repository snapshot with the MODULOS identity refresh merged on top. The existing service pages, client portal, admin panel, Firebase integration, blog/careers pages, and NFC business-card panel are retained.

## Project map

| Path | Purpose |
|---|---|
| `index.html`, `about.html`, `work.html`, `contact.html` | Name-first company website |
| `development.html` and other service pages | Published service catalogue |
| `login.html`, `dashboard.html`, `admin.html` | Existing client and administration flows |
| `js/app.js`, `js/app.min.js` | Shared application logic and generated minified bundle |
| `js/firebase-config.js`, `database.rules.json` | Firebase client configuration and RTDB rules source |
| `nfcbusinesscp/`, `datas/` | NFC business-card panel and data |
| `assets/brand/` | Logos, fonts, film, social assets, presentation and email signature |
| `outputs/brand_refresh_qa/` | Baseline merge QA, current follow-up QA and defensive security review |
| `scripts/` | Existing NFC helper and brand build/metadata scripts |

## Brand system

Primary line: **MODULOS — An Independent Digital Company.** Palette, typography, logo variants, motion identity and downloadable supporting files are documented in `assets/brand/BRAND_GUIDE.md` (the former public Brand Kit page has been retired). The brand film is motion design, not documentary company footage. Work page examples are in-house only; no client outcomes are claimed there.

## Local preview

From the repository root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`. The Firebase security rules source is `database.rules.json`; it has been validated with the Realtime Database Emulator, but that does not deploy rules to the live project.

## Existing app / deployment checks

- Google sign-in is the only authentication path on the main client portal and main admin page. The separate NFC business admin remains distinct and keeps its existing email/password Firebase gate.
- Google sign-in and rules have not been tested against the live Firebase project. Enable Google as a provider, add the production and preview domains to Authorized domains, and deploy `database.rules.json` from Firebase Console before using portal tickets.
- Static-site code and Firebase client configuration are public by design; protect data with Firebase rules and rotate any leaked credentials. Historical Git commits were found to contain GitHub-token-shaped strings; revoke/rotate those credentials and clean history through authorized repository access.
- Root HTML pages load `js/app.js`; `js/app.min.js` is a regenerated minified mirror, not currently referenced by the root HTML pages.
- Follow-up responsive, authentication-flow and emulator QA is recorded in `outputs/brand_refresh_qa/FOLLOW_UP_QA.md`; security risks and the pre-release checklist are in `outputs/brand_refresh_qa/DEFENSIVE_SECURITY_REVIEW.md`.
- `CNAME` contains `modulos.in`; the actual GitHub Pages publishing source is configured in repository Settings → Pages.
- `sitemap.xml`, `robots.txt`, canonical URLs and metadata are in the repository root.
- Before publishing, preview all routes and confirm the deployment source branch and any backend requirements.
