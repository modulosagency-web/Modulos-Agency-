# MODULOS portal-auth, motion-assets and page-repair QA

**Date:** 9 December 2026  
**Status:** local source update and packaged QA only. No production Firebase settings, rules, functions, website publishing, GitHub push or NFC admin changes were made.

## Delivered source changes

- Main client portal and admin sign-in UI use Firebase email/password only; Google sign-in buttons, provider/popup/redirect imports and the unused Google popup CSP allowance were removed from the main site.
- Signup checks the bundled disposable-domain snapshot (11,752 domains, `disposable-email-domains-js` 2.9.0) and fails closed if the list cannot load. It rejects the exact reserved admin address in the browser and sends a Firebase verification email for new accounts.
- The client blocks dashboard, ticket and contact actions until the current Firebase user is verified and the current sign-in provider is `password`.
- RTDB rules were changed to require the verified password provider for protected portal actions and the exact verified `admin@modulos.in` email for admin data.
- `functions/enforcePortalSignupEmailPolicy` adds server-side rejection for known disposable domains and the reserved admin address. It is **not active until the Firebase project has Authentication with Identity Platform enabled and the trigger is deployed/attached**; see `PORTAL_AUTH_SETUP.md`.
- A silent 8-second H.264/720p motion banner and poster were added. The homepage’s existing brand film remains; the new banner is featured on About, Work and Video Editing pages. Ambient playback respects reduced-motion and data-saver settings.
- Public legal copy now describes the email/password and email-verification flow; the NFC panel remains untouched.

## Checks performed

- **Firebase Realtime Database Emulator:** 42 rule checks passed, including verified email/password client access, Google-provider denial, unverified-user denial, exact verified admin access, and existing ticket/contact/admin behavior.
- **Email policy tests:** 7 Node tests passed for browser/server list parity, blocklist size, case-insensitive disposable-domain rejection, subdomain handling, IDN normalization, reserved-admin rejection and invalid input.
- **Browser QA:** 18 root HTML routes tested at widths 320, 390, 768 and 1440 px. No page errors or horizontal overflow. Mocked Firebase checks covered email/password-only UI, disposable/admin signup rejection, verification panel/refresh, dashboard guard, contact submission, ticket creation/chat, admin replies/tabs, non-admin denial, mobile navigation and reduced motion.
- **Local link/asset audit:** 826 normalized HTML/CSS references checked; zero missing files and zero broken local anchors. Template placeholders were not treated as links.
- **Motion asset:** H.264, 1280×720, 24 fps, 8 seconds, silent; about 157 KB, with a 63 KB JPEG poster. Render script: `scripts/render_modulos_motion_banner.py`.
- `functions` production dependencies report zero npm audit vulnerabilities. Function tests and syntax checks passed; the declared Cloud Functions runtime is Node.js 22.

## Not tested / deployment prerequisites

- Browser auth flows were mocked for UI regression tests. No live Firebase signup, password sign-in, email delivery, reset email, production RTDB operation or production provider configuration was tested.
- The Identity Platform blocking function is source code only. Until Identity Platform and the `beforeUserCreated` trigger are enabled and deployed, a determined caller can bypass the browser-only blocklist at Firebase Authentication. Do not claim server-side disposable-email rejection is active until this prerequisite is complete and tested.
- Updated database rules were tested in the emulator but not deployed. No Firebase project settings or existing accounts were altered.
- The Firebase project may still have Google as an enabled provider in its console. The main website has no Google sign-in path and its RTDB rules reject non-password providers; confirm the project setting before production rollout if Google should be disabled globally.
- Public signup cannot create `admin@modulos.in` in this source. A trusted operator must provision the admin account; it must use email/password and complete email verification.
- Existing Google-only accounts will not pass the new rules until a controlled password-account migration or setup is completed.
