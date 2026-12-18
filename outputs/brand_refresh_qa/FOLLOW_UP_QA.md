# MODULOS follow-up QA

**QA date:** 2026-12-09 (local date)  
**Scope:** Google-only main portal/admin UI, Firebase Realtime Database rules, ticket/contact flows, responsive cleanup and public-site retirement of the former Brand Kit route. The NFC business admin is a separate app and was preserved.

## Results

- **Browser:** 18 root HTML routes (excluding the authoring `template.html`) checked at 320, 390, 768 and 1440 px. No horizontal overflow or uncaught page errors in the final pass.
- **Google-only UI:** login page has no password/register form; first Google sign-in creates the Firebase account. Admin UI is restricted client-side to `admin@modulos.in`, and database rules independently enforce the same admin identity.
- **Ticket UI (mock Firebase; no production writes):** ticket form creates the UI ticket/summary, shows the initial description in chat, and sends a follow-up message. Admin listing, reply, and tabs all passed. A non-admin Google user did not see the admin panel; the final run now asserts this explicitly (`nonAdminDenied: true`).
- **Contact UI (mock Firebase):** the authenticated Google email is displayed read-only; submission passed using form controls by name. Success feedback appeared.
- **Mobile/accessibility:** menu opens and Escape closes it while `aria-expanded` tracks state. The muted looping brand film pauses and disables preload under `prefers-reduced-motion`; announcement rotation also stops. Data-saver preference disables ambient video autoplay/preload.
- **Realtime Database Emulator:** 39 rule checks passed, including Google-provider/verified-email requirements, owner-only ticket/summary/message access, admin listing and atomic status updates, resolved-ticket write denial, contact validation, HTTPS ad creative checks, visitor counter bounds, suspension handling, and denied impersonation/self-admin writes.
- **Firebase CDN:** the pinned app/auth/database/analytics module URLs at SDK 13.5.0 returned HTTP 200. This spot check confirms endpoint availability, not that 13.5.0 is the latest release. No SDK bump was made; recheck official release notes before a future upgrade: https://firebase.google.com/support/release-notes/js
- **Live connectivity spot check:** the configured public announcements endpoint returned HTTP 200 and four response bytes were read; the response body was not retained. This checks only anonymous read reachability—not data state, sign-in, authenticated writes, or deployed-rule correctness.
- `js/app.min.js` was regenerated from `js/app.js`; root HTML pages load the source module directly.
- The sitemap now excludes the retired Brand Kit route and uses the current local date.

## Not verified / not deployed

- No Google sign-in was completed against the live Firebase Auth project. Google provider enablement, production/preview Authorized domains, and any existing password-account migration still need Firebase Console confirmation.
- The emulator-tested `database.rules.json` was **not** deployed to the live Realtime Database. Live authenticated ticket/contact writes and admin reads were not attempted.
- No commit, GitHub push, GitHub Pages publish, or live-site change was made. The Drive ZIP and local preview are handoff/QA artifacts, not deployment.
- Ads are not fabricated or published. The admin supports HTTPS creatives; a banner appears only after an authorized admin adds one.

## Security handoff

- The Firebase browser configuration and static source are public by design; database authorization belongs in Firebase Rules, not client JavaScript.
- The earlier client-side decoy/bot redirect was removed because it was not real access control. Authentication, ownership, data validation and admin access are checked by the rules source.
- Historical GitHub-token-shaped strings were found in repository history. The old token was not used or copied; revoke/rotate any exposed token and clean history through authorized GitHub access before publishing.
