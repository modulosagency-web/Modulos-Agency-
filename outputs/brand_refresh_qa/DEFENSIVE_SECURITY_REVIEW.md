# MODULOS defensive security review

This is a defensive review of the static site, main Firebase ticket/admin app, and separate NFC business admin. It is not a bypass or exploit playbook.

## Improvements made in the follow-up

- Main portal and main admin sign-in use Google only. Account verification/provider checks are present in the client and independently required by `database.rules.json`; `admin@modulos.in` is the sole configured admin identity.
- Ticket reads are owner-scoped; only the admin can list all tickets. The user-scoped summary path is restricted by UID. Chat messages validate author/UID and size, resolved tickets block customer replies, and admin status changes update the primary ticket and summary atomically.
- Contact creation requires a verified Google user and validates the authenticated UID/email plus field lengths. Admin-only reads protect contact messages and user/login lists.
- Admin-only writes protect announcements, ads, agents and suspension flags. Banner creative/destination URLs require HTTPS. Security rules reject anonymous writes, non-Google ticket creation, user impersonation and self-assigned admin fields.
- Inactive client-side decoy/bot-redirect code was removed; it could not protect data or conceal static source. The fake “security log” controls were removed with it.
- Dynamic visitor-facing content is escaped before insertion. The project still needs normal content review and safe link handling for future new features.

## Risks that remain

1. **Static-source visibility:** HTML, JavaScript and Firebase web configuration are extractable by design. Never place service-account keys, GitHub tokens or other secrets in these files. Use server-side authorization and narrow Firebase Rules.
2. **Firebase Console configuration:** Google provider enablement and Authorized domains are project settings. They were not accessible here. The emulator tests do not prove live provider setup or deployed rules.
3. **Legacy account migration:** If `admin@modulos.in` or a customer email is already registered with a different Firebase provider, Google sign-in may require an explicit provider-link/migration step. No password fallback was added to the main portal.
4. **Client-side abuse limits:** UI cooldowns are best-effort; a determined client can bypass them. Rules enforce ownership and payload shape, but not strong rate limits, moderation or notifications. For production anti-abuse, consider Firebase App Check plus a trusted backend/Cloud Function with rate limiting and server-side ticket notifications.
5. **Historical GitHub token exposure:** prior repository commits contain token-shaped values. A current-tree scan had no checked-pattern matches, but historical credentials should be revoked/rotated and the history scrubbed before a public push. The old PAT was not reused.
6. **Separate NFC admin:** `nfcbusinesscp/admin/index.html` remains a separate email/password-gated tool and asks its operator for a GitHub token stored in browser `sessionStorage`. This was deliberately not merged into the main client portal; it still carries browser/XSS exposure and should use a narrowly scoped, short-lived token or a trusted server-side GitHub proxy where feasible.
7. **No deployment:** `database.rules.json` is a local source file. Until it is deployed through authorized Firebase Console access and tested against the real project, production continues using whatever rules are currently live.

## Operational checklist before production release

- Enable the Google provider in Firebase Authentication and add the production site domains to Authorized domains.
- Confirm `admin@modulos.in` is a Google provider account and resolve any existing non-Google provider collision through a controlled migration.
- Review `database.rules.json` against existing live data, deploy it from Firebase Console, then run authenticated customer/admin ticket tests on the live project.
- Enable and monitor Firebase App Check; consider server-side rate limiting, ticket notifications and abuse monitoring.
- Revoke historical GitHub tokens and remove sensitive strings from Git history using authorized repository access. Do not reuse the token previously pasted in chat.
- Remember: the Drive ZIP is not a GitHub Pages deployment. A separate authorized publish action is needed to update the live site.
