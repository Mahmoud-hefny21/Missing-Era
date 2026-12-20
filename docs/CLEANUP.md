# MISSING ERA cleanup and integration review

20 December 2026 · Next.js 16.5.3 · Prisma 6.19.3 · Windows · release **HOLD**

## Scope and method

The working tree had zero commits. Git listed the application as untracked. A separate 194-file snapshot taken after the concurrent design work provided the baseline. The snapshot excludes ignored environment files and build output. Git no-index comparisons and file-by-file checks covered source, tests and configuration. No application files were deleted. No prior changes were reset or staged.

The [inventory](TREE.md) lists paths. Review covered the App Router pages and loading/error boundaries, layout and UI components, 12 feature folders, seven protected mutation handlers, Auth.js and contact handlers, five collection Server Actions, Prisma schema and existing migrations, shared validation, security and provider code, tests, dependencies and operator tooling. The initial TypeScript graph had 146 TS/TSX files under src, tests and prisma. The final graph had 151. No local import cycles were detected. Framework route exports, CSS imports, dynamic imports and CLI dependencies were retained.

## IMPLEMENTED

- Removed the unused contact type, unused form ref, unused collection row group property and four unused theme variables in both modes. No unused imports were reported by the baseline compiler. No dependencies met the safe-removal criterion. Prisma supports the CLI, and React DOM is a framework runtime requirement. No application manifest or lock changes.
- Reused a single skeleton layout across seven loading boundaries. Preserved counts, row styles, motion and visible content. Shared service icon choices across validation, editing and display. Shared staff roles across validation, editing and search. The original role options and default are preserved.
- Shared pagination across five protected pages. The extra eleventh database record determines availability of the next page and is excluded from client rows. Removed redundant slicing. Search and write authorization remain on the server. Replaced unchecked admin section casts with a validated key and restricted mutation types to writable areas.
- Separated submission handling from contact markup. Added typed response parsing and consistent field errors across Admin and contact forms. Malformed success responses now enter the existing error state. The server still validates independently. No new public cache or permission grants.
- Replaced non-null assertions in catalog mutations with narrowed prior records. Kept version checks and transactional audit writes. Removed repeated icon selection logic and simplified inquiry email history assembly.
- Connected the GitHub checks workflow to the public CLOUDINARY_CLOUD_NAME repository variable. The new Cloudinary-hosted brand assets require this name. No key or secret is passed to public assets. The isolated PGlite 0.6.3 operator dependency was absent from the workspace and was restored under ignored .local/recovery. The existing encrypted snapshot restored into memory and all eight tables matched.

## Bug fixes and regression evidence

| Root cause and impact | Change | Evidence |
|---|---|---|
| The browser interpreted the displayed business time in the visitor's timezone. The minimum day came from UTC. Valid future meetings could be rejected. | The server supplies the business-zone day and both sides use the same future-meeting check. The client loads time conversion only when scheduling. | VERIFIED for Cairo and New York, including ambiguous and nonexistent local times. |
| Formatting characters counted toward the minimum phone length. | Count actual digits while preserving permitted formatting. Bound the service slug length and return an actionable field error for an unavailable service. | VERIFIED by contract tests and browser validation, focus and retry. |
| Clearing a saved file input left its React preview and object URL behind. | Notify the file control when cleared and release object URLs on replacement or unmount. | VERIFIED through the Cloudinary create, edit and removal workflow and a preview reset assertion. |
| Client code assumed API responses were shaped correctly. | Check each endpoint's success contract and error field types. | VERIFIED by valid and malformed response tests. |
| The workflow had no Cloudinary brand name after image hosting changed. | Read the repository variable and report missing configuration before build. | IMPLEMENTED. Remote execution BLOCKED. |

## VERIFIED

| Check | Baseline | After cleanup |
|---|---|---|
| TypeScript including unused locals and parameters | Passed | Passed |
| ESLint | Passed | Passed |
| Production build | Passed | Passed, 29/29 build entries |
| Vitest unit and isolated integration suites | 17 passed | 21 passed |
| Chromium Playwright | 8 passed | 9 passed |
| Automated accessibility | Prior baseline available | No violations reported on eight routes in both themes |
| Dependency audit | Reviewed lockfile | Zero reported vulnerabilities |

The initial test discovery included duplicate copies under the temporary snapshot. It was relocated outside app and Vitest reran against the seven original test files. Only unique tests are counted. The intermediate pagination suite passed 18 tests. The final suite passed 21 across eight files.

Chromium checked Home, About, Services, Projects, Contact, Privacy, Terms and Admin login at five widths in both themes. Of 32 public/login screenshot pairs at 390 and 1440 pixels, 16 were byte-identical after decoding. The others differed by at most two levels per 8-bit channel. No spacing, font, color or design changes were intended. The homepage retained the existing single-hero, route-prefetch and initial script budget assertions. No new Lighthouse speed claim is made.

The authenticated suite used an isolated Neon schema and the configured Cloudinary account. It exercised MFA login, revocation, logout, roles, inquiry submission and persistence, failed email retention, founder CRUD and visibility, empty search, project CRUD and image replacement, service CRUD, settings and content updates, cache invalidation and private route denials. Staff management uses deactivation. No user deletion feature was added. The restored normal server returned 200 for all public routes and login, and 401 for anonymous Admin. No QA header was present.

## Remaining work

- **BLOCKED** Real Resend delivery requires RESEND_API_KEY, EMAIL_FROM, CONTACT_NOTIFICATION_EMAIL and a consenting DELIVERY_TEST_RECIPIENT. QA intentionally disables delivery. No customer was emailed.
- **BLOCKED** Hosted CI, HTTPS, external monitoring and provider verification require authorized environments. Configure the public Cloudinary name for GitHub checks. Require the separate authenticated media workflow before release.
- **NOT TESTED** Full cross-browser and physical device testing, every route error boundary under forced provider failure, high-volume performance, live staff writes and independent security assessment.
- **IMPLEMENTED** The current checks use the existing ESLint 9 release. The lockfile marks it deprecated. Schedule a separate compatibility-tested upgrade with eslint-config-next. No blind version changes were made.
- **HOLD** Follow [release readiness](RELEASE-READINESS.md) for exposed credential rotation, named administrator enrollment, off-device recovery, hosted controls and approvals. No deployment, commit, push or production database reset was performed.