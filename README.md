# MISSING ERA

Next.js App Router application for the public site and private company dashboard. The original GitHub main branch had no commits, files or project settings. The supplied handoff stays outside this repository.

## Configured Windows workspace

Use the [release readiness report](docs/RELEASE-READINESS.md) and [operator guide](docs/OPERATOR.md) first. The local database login is restricted. Run migrations, staff enrollment and sandbox checks with the operator launcher. Keep elevated credentials outside the application.

## Local setup

Use Node 22.15+ or a newer supported LTS and npm. Run these commands in the app directory. On Windows PowerShell use npm.cmd and npx.cmd.

1. Run `npm ci`. For a fresh clone only, copy .env.example to .env. Keep the existing .env on a configured machine.
2. Set DATABASE_URL to the pooled Neon URL and DIRECT_URL to the direct endpoint for the same database with TLS. Use a password manager to generate independent random AUTH_SECRET (48 bytes, hex) and MFA_KEY (32 bytes, hex). Protect both in the environment secret store. Set AUTH_URL and NEXT_PUBLIC_SITE_URL to http://localhost:1515 without a trailing slash.
3. Run `npm run db:generate`, `npm run db:migrate` and `npm run db:seed` once per new database. Seeds use stable IDs and preserve edits. Repeating a seed restores deleted initial entries.
4. Use the [founder setup and verification guide](docs/ADMIN-ACCOUNTS.md). The operator prompts privately for the first password. Sign in at [Admin](http://localhost:1515/admin/login) after QR enrollment. Never put staff credentials in environment files.
5. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET. Upload only approved public images. Set RESEND_API_KEY, EMAIL_FROM and CONTACT_NOTIFICATION_EMAIL to enable delivery. Blank provider values leave saved inquiries available for manual follow-up.
6. Run `npm run dev` or `npm run build` followed by `npm start`. Visit [localhost:1515](http://localhost:1515). Stop the previous server before switching modes.

Public contact variables in the template initialize Settings at first seed. Edit the saved values through Admin afterwards. Project cards appear only after you approve publication and supply a cover image and public HTTPS link. Meeting times are requests until staff confirm and send an update. Check the activity log for Resend acceptance and delivery failures. Provider acceptance does not guarantee inbox delivery.

## Operations

See the [cleanup and integration review](docs/CLEANUP.md) for the current regression results.

Read the [security review](docs/SECURITY-REVIEW.md) and [verification results](docs/SECURITY-TESTS.md) before deployment.

Read [Architecture](docs/ARCHITECTURE.md), [Security](docs/SECURITY.md), [Testing](docs/TESTING.md) and [Deployment](docs/DEPLOYMENT.md). See the [performance report](docs/PERFORMANCE.md) and [file inventory](docs/TREE.md).
