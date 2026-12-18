# Portal authentication security review

## Controls present in the local source

- The main portal exposes email/password sign-in and signup only. Google popup/redirect code is absent from the portal configuration and UI.
- Firebase email verification is required by the app’s access checks and by RTDB rule conditions (`email_verified === true`).
- RTDB protected paths require the `password` sign-in provider. Admin-only paths also require `auth.token.email === 'admin@modulos.in'` and a verified email.
- Public signup checks a bundled 11,752-domain disposable-email blocklist. It rejects the exact admin email, and fails closed if the list cannot be loaded.
- `functions/enforcePortalSignupEmailPolicy` repeats the disposable-domain and reserved-address policy on Firebase Authentication’s account-creation path.
- The policy tests check domain normalization, subdomains, case, IDNs, invalid email shapes, admin reservation and byte-for-byte list parity with the browser snapshot.

## Release blockers / limitations

1. **Identity Platform is a hard prerequisite.** Firebase Authentication blocking functions do not run on a project without Authentication with Identity Platform. The function has not been deployed or attached. A client-only domain check can be bypassed. Treat disposable-mail rejection as not server-enforced until Identity Platform is enabled, the trigger is attached, and direct-API negative tests pass in staging.
2. **Admin account provisioning must be trusted.** The public signup path rejects `admin@modulos.in`, and the function repeats the check. Create or migrate the admin account using a trusted Firebase Console/Admin SDK operation; do not put service-account credentials in this repository or ZIP. Confirm the resulting ID token has the exact email, `email_verified: true` and `sign_in_provider: password`.
3. **Existing account migration is not automated.** Google-only users do not qualify under the new RTDB rules. Plan a controlled password setup/migration, especially for the existing administrator, before enabling the rules in production.
4. **Firebase Console provider state was not changed.** The website no longer offers Google sign-in; the Firebase project may still have Google OAuth enabled. Review other approved project consumers before disabling a provider globally. Regardless, non-password sign-ins are rejected by the new RTDB rules.
5. **Disposable lists are heuristic.** The bundled list can miss providers, become stale or produce false positives. It is not proof that a mailbox is permanent. Provide a support route for legitimate blocked email addresses and refresh the pinned list deliberately.
6. **Production state is unchanged.** The emulator’s 42 passing checks validate the local rules source, not the deployed RTDB rules, Firebase Auth provider settings, verification email template or blocking-function deployment.

## Required pre-release checks

- Confirm Firebase Authentication with Identity Platform and its billing/plan impact.
- Enable email/password for the main portal and ensure email verification links use the intended MODULOS domain/action URL.
- Provision and verify the admin account through an authorized path; ensure public signup cannot create that address.
- Attach and deploy the `beforeUserCreated` hook; test direct Firebase signup for known disposable domains, subdomains and the reserved admin email.
- Deploy rules separately after review; test unverified, Google-provider, other verified password user and exact admin identities against staging.
- Confirm any existing Google-only accounts have a supported migration path and that the separate NFC admin remains unchanged.
