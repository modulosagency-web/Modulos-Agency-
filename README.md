# Modulos Agency — Complete Website

Official site for **modulos.in** — services, client dashboard (project tickets), admin panel, contact, and the NFC business-card panel.

## What's inside
| Path | Purpose |
|---|---|
| `index.html` + service pages | Marketing site (Home, Services, Contact) |
| `login.html` | Client portal — register / login / email verification |
| `dashboard.html` | User side — raise project **tickets**, chat with support |
| `admin.html` | Admin (`admin@modulos.in`) — all tickets, replies, contact messages, stats |
| `js/app.js` | All app logic (auth, tickets, chat, **typing indicator**, fallbacks) |
| `js/firebase-config.js` | Firebase Auth + Realtime Database config |
| `database.rules.json` | **RTDB security rules (source of truth — must be deployed)** |
| `nfcbusinesscp/` | NFC business-card admin panel |
| `scripts/helpers.js` | GitHub Actions helper for NFC panel |
| `datas/` | NFC businesses data |

## ⚠️ One-time Firebase setup (2 minutes — required for tickets to work)

The site code is complete, but the **live Firebase project still runs old database rules**, so ticket create/list and the visitor counter fail with `permission_denied`.

1. **Deploy RTDB rules**
   - Firebase Console → your project → **Realtime Database → ⋮ → Rules**
   - Select everything, paste the **entire contents of [`database.rules.json`](database.rules.json)**
   - Click **Publish**
2. **(Recommended) Auth → Settings → Authorized domains → Add `modulos.in`**
   - Lets verification/reset links return straight to the site
3. Re-test: register → verify email → dashboard → **Raise ticket** → admin replies.

## Features
- Email/password auth with **email verification** gate
- Project tickets: service, subject, description → chat thread
- Admin dashboard: tickets, status (open / in-progress / resolved), contact messages, visitor stats
- **Live typing indicator** (both sides), Enter-to-send, animated bubbles
- Works even before rules deploy (graceful fallbacks: ticket list via `/tickets`, single-path create)
- SEO meta, sitemap, robots (admin/dashboard/login noindex)

## Local preview
```bash
python3 -m http.server8080
# open http://localhost:8080
```

## Build / security note
- `js/app.js` is the readable source (kept in workspace); production pages load **`js/app.min.js`** (terser, compress+mangle).
- After any change to `app.js`: `npx terser js/app.js --compress --mangle --module -o js/app.min.js` then commit the min file.
- Firebase API key in `firebase-config.js` is public by design — RTDB rules are the real access control.

## Site protection
- `js/security.js` runs first in `<head>`: automation/scrapers → instant redirect to `decoy.html` (zero Modulos data) + beacon logged to RTDB `/security` (Admin → Security tab).
- DevTools deterrent overlay + shortcut guard (best-effort — browsers own the F12 key; client-side code can never fully block inspection of a public site).
- QA/testing bypass: set `sessionStorage.setItem('mqa','1')` before navigation.
- Ticket support assistant: auto human-like replies (typing + delays) with fallback to 📞 +91 77365 12393 / ✉️ support@modulos.in + "20 min new agent" message; goes silent once a human admin replies.
