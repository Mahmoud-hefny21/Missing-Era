# Release handover · 19 December 2026

The remote repository was empty on main. The working copy is app. No commits, pushes or deployment were performed. The approved board, handoff text and original image files remain outside the Git repository. The application uses the supplied logos and Earth illustration.

## Implementation

Seven public routes, private login, overview, inquiries, projects, services, founders, content, settings, users and activity are implemented. Service selection flows into the inquiry form. Confirmation is manual and uses the saved time zone. Project links open in a new tab. The dashboard uses the same theme and permission-aware navigation. See [inventory](TREE.md) and [architecture](ARCHITECTURE.md).

The initial migration was applied to Neon. The public schema was verified with five services, three founder records, two structured settings records, no portfolio entries, no staff accounts and no inquiries. Automated browser writes were isolated in a separate QA schema. Cloudinary upload, replacement and deletion used the configured account and supplied brand assets.

See [performance measurements](PERFORMANCE.md) for the subsequent optimization pass and paging migration.

## Local verification

| Command | Result |
| --- | --- |
| npm run db:migrate and npm run db:seed | Applied to Neon |
| npm run lint | Passed |
| npm run typecheck | Passed |
| npm run build | Production webpack build passed |
| node tests/helpers/sandbox.mjs verify | Fifteen Vitest checks and eight Chromium workflows passed |
| node tests/helpers/accessibility.mjs | No automated violations returned for seven public routes and admin login in both themes |
| npm audit | Zero reported vulnerabilities |
| node tests/helpers/secret-check.mjs | No configured secret values found in Git candidates or browser assets |

Browser coverage includes widths 360, 390, 768, 1024 and 1440, public navigation, theme persistence, contact validation and persistence, failed email retention, admin login and logout, role changes, forbidden requests, deactivation, inquiry status and confirmation, founder edits and visibility, project publication, image validation and replacement, direct link behavior, settings, content, service visibility and cross-origin rejection. An additional isolated rate check observed HTTP 422 for invalid forms followed by HTTP 429. Signed-out access to /admin returned HTTP 401 and /careers returned 404. The live external destination in the link test was intercepted. Browser checks do not constitute a full manual accessibility review or security assessment.

See the [security review](SECURITY-REVIEW.md) and [verification record](SECURITY-TESTS.md).

## Release dependencies

- Replace the database and media credentials shared in chat. Update both database URLs. Separate production roles, branches and provider keys from development.
- Bootstrap the first real administrator using the private email and password variables in [README](../README.md). The test account exists only in QA.
- Supply Resend credentials, a verified sender and monitored notification address. Real email acceptance and delivery need verification. The application saves inquiries and records failed mail attempts in the meantime.
- Confirm public contact details and social profiles, approved project covers and URLs, and legal wording. Founder portraits are optional.
- Complete [deployment verification](DEPLOYMENT.md), including restore drills, real device checks, final domain configuration, web vitals and hosted security headers. GitHub Actions has not been run remotely.