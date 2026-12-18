# MODULOS GitHub snapshot merge — historical QA handoff

> Historical baseline from the earlier brand refresh. It predates the 9 December 2026 portal email/password and motion-banner update. For current authentication and route results, see `../portal_auth_motion_update/FOLLOW_UP_QA.md`.

## Source and scope

- Public repository: `https://github.com/modulosagency-web/Modulos-Agency-`
- Latest source snapshot fetched: `main` at `932b47f` (`FIX: skip-link first in tab order`). The full Git history (102 commits) is present in the local working clone.
- Refresh branch: `arena/brand-refresh` (local only; not pushed).
- The GitHub Pages source/settings and live deployment were not changed.

## Merged changes

- Added the MODULOS name-first identity to the homepage and shared brand system; created Brand Kit; refreshed About, Work and Contact.
- Work contains the in-house MODULOS identity system only. Removed unverified client testimonials, metrics and founder-history claims from the refreshed company-facing pages and `llms.txt`.
- Added local brand assets (logo system, Manrope fonts, motion film/cuts/captions, OG/social assets, email signature and editable presentation).
- Restored the detailed 36-family Development catalogue and its CSS/JS/illustrations from the prepared workspace version.
- Kept GitHub snapshot features and files including skip links, Blog/Careers, PWA manifest, login/dashboard/admin, Firebase config/rules, NFC panel/data, existing service routes and root `CNAME`.
- Patched the logged-out Contact form return target in both source and production JS. Merged brand fields into the current PWA manifest, added Brand Kit to the sitemap, and aligned Open Graph/Twitter/JSON-LD metadata.

## Validation

- 21 HTML pages: local links/assets, canonical/brand metadata, JSON-LD and skip-link checks passed.
- Sitemap: 15 public URLs; local targets exist; login/dashboard/admin are excluded.
- Browser: all 21 routes loaded at 320, 390, 768 and 1440px without horizontal overflow.
- Brand Kit mobile navigation opened; Contact logged-out form returned to `contact.html#contactForm`.
- Development search returned a Flutter match; all 36 catalogue cards present and illustrations loaded.
- Brand film played in-browser at 1920×1080, duration 18 seconds.
- `node --check`/ES-module syntax checks and Python script compilation passed.

## Not performed

- No GitHub push or production deployment was performed. GitHub connector/CLI write access is unavailable in this session.
- No Firebase login, database write, or rules deployment was performed.
- PPTX passed package integrity/five-slide checks but was not visually rendered in this environment.
- Email-signature absolute logo URL has not been verified against the live deployment.
- The PAT previously pasted in chat was not used and is not in the package; revoke it.
