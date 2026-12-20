# Verification

For hosted checks set the GitHub repository variable CLOUDINARY_CLOUD_NAME to the public brand account name. Never expose API keys or secrets through public variables. See [cleanup results](CLEANUP.md).

In the configured Windows workspace, use [the operator launcher](OPERATOR.md) for isolated QA. The normal server role cannot access QA schemas.

The operator enrollment suite creates a disposable staff identity in the isolated schema and verifies recovery. Each authenticated browser fixture provisions a fresh QA authenticator. Run npm run lint, npm run typecheck, npm audit, npm run build and npx playwright install chromium. Run npm test for unit checks alone. Database integration checks require QA configuration.

Use a development database or isolated Neon branch. These commands allocate a separate randomly named PostgreSQL schema, generate unique local credentials in ignored .local/qa.json and disable Resend in the QA runtime.

1. Stop any existing server on 1515. Run `node tests/helpers/sandbox.mjs init`.
2. Run `node tests/helpers/sandbox.mjs serve` and keep this terminal open.
3. Run `node tests/helpers/sandbox.mjs verify` in a second terminal. It runs npm test and npm run test:e2e. Browser tests require an isolated server header before mutation. The project workflow uploads approved brand images to the configured Cloudinary account, replaces one and deletes the test project. The destination page for example.com is intercepted in Playwright.
4. Review screenshots under .local, then stop the QA server and start the normal app. Repeated runs share the login rate limit. Use a fresh QA schema for clean runs. When retiring a test schema, confirm its exact generated name against .local/qa.json and remove only that isolated schema through the Neon console. Discard the matching local QA credentials afterwards.

Never point browser writes at the public application. Use a verified sender and consented recipient in a separate controlled acceptance run for email. The automated suite intentionally tests failure retention. Cross-browser, device performance, hosted TLS, accessibility with assistive technology and restore drills require release checks.
