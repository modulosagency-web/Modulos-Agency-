# MODULOS portal authentication setup

This update changes only the main MODULOS portal. The NFC business admin remains separate and is not configured by these instructions.

## Current behavior in the source tree

- The main portal has Firebase email/password signup and sign-in; no Google-account button or provider flow is present in the portal UI.
- Signup screens known disposable domains using the blocklist snapshot in `assets/auth/disposable-email-domains.json` (from `disposable-email-domains-js` 2.9.0, CC0-1.0). If that file cannot be fetched, browser signup stops rather than skipping the check.
- New accounts receive a Firebase email-verification link. The client dashboard, tickets, chat and contact submissions are gated until the Firebase user is verified.
- `database.rules.json` requires `auth.token.firebase.sign_in_provider === 'password'` and `auth.token.email_verified === true` for protected portal actions. Admin database paths also require the exact `admin@modulos.in` email.
- `functions/index.js` defines `enforcePortalSignupEmailPolicy`, a Firebase Authentication `beforeUserCreated` blocking function. It checks the same disposable-domain package and rejects public signup for `admin@modulos.in`.

## Important: server-side signup rejection prerequisite

A client-side blocklist is useful for feedback but can be bypassed by calling Firebase Authentication directly. Firebase Authentication blocking functions require **Firebase Authentication with Identity Platform**. The source code alone does not activate this protection.

Before representing disposable-domain rejection or admin-email reservation as server-enforced in production:

1. In the Firebase Console for the MODULOS project, confirm or enable **Authentication with Identity Platform**. Review the plan/billing impact first; no project setting was changed in this update.
2. Enable Firebase **Email/Password** sign-in for the main portal. Do not make changes to the separate NFC app's providers as part of this task.
3. Create the admin account through a trusted Firebase Console or Admin SDK path, not through public signup. Use the exact `admin@modulos.in` address, a password credential, and complete email verification (or mark it verified using an authorized admin process). Never put service-account credentials in the website or ZIP.
4. Link the Identity Platform **before user created** trigger to `enforcePortalSignupEmailPolicy` and deploy the function. The function's region is `asia-southeast1`; the configured Node.js runtime is 22.
5. Deploy and test Realtime Database rules separately only after an authorized review:

   ```bash
   firebase deploy --only functions:enforcePortalSignupEmailPolicy
   firebase deploy --only database
   ```

   Run the rules and function tests before deployment. Do not use these commands until the Firebase CLI is authenticated to the intended project and the Identity Platform prerequisite is satisfied.

6. Verify in a staging project that a permanent mailbox can register and verify; a known disposable domain is blocked even when signup is sent directly to Firebase; a public attempt to create `admin@modulos.in` is blocked; unverified users cannot read/write protected data; and only the verified password account `admin@modulos.in` reaches the admin dashboard.

The blocking function rejects the reserved admin address for any public account-creation flow. The admin account must therefore be provisioned by a trusted operator. If the Identity Platform trigger is absent, only the client-side checks and database access gates in this source are active; signup rejection itself is not guaranteed.

## Blocklist updates

The browser file and Functions dependency are pinned to `disposable-email-domains-js` 2.9.0 and covered by a consistency test. To refresh the list, update the pinned dependency, export the package's `disposableEmailBlocklist()` to `assets/auth/disposable-email-domains.json`, then run `npm test` in `functions/`. Review the resulting changes before packaging or deployment. Blocklists cannot guarantee detection of every temporary mailbox and can produce false positives; provide a support path for legitimate users.

## Existing Firebase users

The new RTDB rules intentionally reject sign-ins whose current token provider is not `password`. Existing Google-only accounts do not automatically qualify. Any migration or password setup must be performed through an authorized, controlled process; no existing Firebase users were changed by this update.
