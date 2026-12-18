# MODULOS defensive security review

**Updated:** 9 December 2026. This report supersedes the earlier Google-only authentication review. It covers the public site and main Firebase ticket/admin app; the NFC admin remains a separate application and was not modified.

## Controls present in the local source

- The main portal offers Firebase email/password signup and sign-in only. Google popup/redirect flows and the unused Google popup CSP allowance were removed from the main site.
- The app gates protected portal actions on a verified Firebase email and the current `password` provider; Realtime Database rules independently enforce both claims.
- RTDB admin data paths require the exact email `admin@modulos.in`, `email_verified === true`, and password auth. Public signup rejects that reserved address; an authorized operator must provision the admin account.
- The browser checks a bundled 11,752-domain disposable-email snapshot and fails closed if it cannot load. A Firebase Auth `beforeUserCreated` blocking function applies the server-side policy when Identity Platform is enabled and the trigger is deployed.
- Existing ticket ownership, message validation, admin-only listing, contact validation, and existing database data constraints are covered by local rule tests.
- The NFC admin stays separate. It was not merged into the client portal or changed in this update.

## Risks and release blockers

1. **Identity Platform and blocking function are unverified.** Availability was not checked, and the source function has not been deployed or attached. A client-only blocklist is bypassable. Do not represent disposable-email rejection as server-enforced until Identity Platform is enabled, the `beforeUserCreated` trigger is attached, and direct Firebase API negative tests pass in staging.
2. **Production rules are unchanged.** The RTDB emulator passed 42 checks against local `database.rules.json`; it does not demonstrate the deployed production rules. Review and deploy through authorized project access, then test using staging identities.
3. **Admin provisioning is trusted-operator-only.** The public signup path rejects `admin@modulos.in`. Provision it through Firebase Console or Admin SDK; never include service-account credentials in this repository or ZIP. Verify an admin ID token has the exact email, `email_verified: true`, and `sign_in_provider: password`.
4. **Existing account migration is not automated.** Existing Google-only accounts do not satisfy the new provider requirement. Plan a controlled password setup/migration, especially for any existing administrator, before deploying the rules.
5. **Firebase Console provider state is not changed.** Google may still be enabled for other consumers of the project. Review approved consumers before disabling it globally; regardless, local rules reject non-password sign-ins for protected portal data.
6. **Disposable lists are heuristic.** A pinned list can miss providers, become stale, or produce false positives. Provide a support path for legitimate blocked users and refresh the dependency deliberately.
7. **Static source is public by design.** Never put service-account keys, PATs, passwords, or other secrets in client JS or the archive. Historical Git commits contained token-shaped values; revoke/rotate exposed credentials and clean history with authorized repository access before a public push.
8. **No deployment or publication.** No production Firebase settings, rules, functions, existing accounts, GitHub repository state or live site were changed. Live Firebase behavior is not proven by mocked browser QA or emulator tests.

## Required pre-release checks

- Confirm Authentication with Identity Platform is available and review plan/billing implications.
- Enable email/password for the main portal and configure verification/reset links and authorized domains for the intended MODULOS host.
- Provision and verify the admin account through an authorized path; ensure public signup cannot claim it.
- Attach/deploy the `beforeUserCreated` hook and test direct Firebase signup against allowed mailboxes, known disposable domains/subdomains and the reserved admin address.
- Review and separately deploy RTDB rules; test unverified, non-password, other verified password and exact admin identities against staging.
- Confirm a supported migration for any existing Google-only accounts; preserve the separate NFC admin.
- Review credentials in Git history and rotate/revoke any exposed values before publication.
