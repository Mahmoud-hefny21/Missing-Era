# MISSING ERA operator guide

Run the commands from the app directory as the authorized Windows operator in a new PowerShell process. Keep credentials in a protected secret manager. Never use command arguments, tickets, chat, screenshots or transcripts for secret material.

## Role separation

Both URLs in the ignored .env use the limited runtime role. DATABASE_URL uses the pooler and DIRECT_URL uses its restricted direct endpoint to satisfy the existing runtime validator. The elevated direct URL is Windows DPAPI-protected outside the app. The launcher supplies it only to selected operator commands. Keep migration credentials entirely out of the web host and any public variables. In hosted environments use a distinct migration job identity and secret store. Windows CurrentUser protection does not isolate malicious code running as that same user.

| Action | Command |
|---|---|
| Verify both runtime connections | `node scripts/verify-runtime.cjs` |
| Check MFA backup and database identity separation | `powershell.exe -NoProfile -File scripts/operator.ps1 check` |
| Check schema version | `powershell.exe -NoProfile -File scripts/operator.ps1 status` |
| Apply reviewed migrations in a maintenance window | `powershell.exe -NoProfile -File scripts/operator.ps1 migrate` |
| Verify secret exclusions | `powershell.exe -NoProfile -File scripts/operator.ps1 scan` |
| Run isolated database tests | `powershell.exe -NoProfile -File scripts/operator.ps1 qa-security` |
| Create and verify a local backup | Use launcher actions `snapshot` then `restore` in separate processes. |
| Run isolated browser tests | Use `qa-init` only for initial setup, then `qa-serve` and `qa-verify` in separate terminals. Stop the normal listener first. QA verification resets QA rate buckets and exercises Cloudinary. |

The grant manifest is scripts/runtime-grants.sql. Keep this role free of memberships and ownership. It can manage public catalogs, append and read activity, insert and process inquiries, manage buckets, update public settings and perform required staff operations. It has no direct factor update privilege. The scoped staff_factor routine permits initial setup and administrator resets. Keep the migration credential separate. Review new migrations for added tables and column grants before release. A normal application compromise can still affect permitted records. Production should isolate operator access and log exports.

## Staff

Use the [founder runbook](ADMIN-ACCOUNTS.md) for normal enrollment. Use the privileged enroll action only in a documented recovery incident. Never set QA_SCHEMA on a regular server.

## Rotation procedure

1. Treat the previously shared Neon owner and Cloudinary credentials as exposed. Assign one operator and an independent reviewer. Record the cutover time, consumers and provider key identifiers in a private incident record. Preserve redacted provider audit events. Take a read-only snapshot and verify restoration. Revoke immediately if compromise is suspected.
2. **Neon.** Confirm the restricted app role works and inventory every consumer of the old owner login, including QA, migration jobs and any other branch sharing credentials. In the provider console rotate that owner password. Keep only the new TLS direct connection in the authorized migration secret store. Update the local DPAPI migration envelope through a trusted provisioning process using CurrentUser protection over the UTF-8 direct URL. Validate the candidate with a read-only migration status check before atomically replacing migration.bin. Never put the owner URL back into .env. Revoke stale connections during an approved window and check provider events. For future runtime rotation, provision a new SQL login with the same reviewed grants, verify permissions and smoke-test both endpoints before retiring the prior runtime login. Do not rotate MFA_KEY or AUTH_SECRET as a side effect.
3. **Cloudinary.** Create a replacement key pair for the correct product environment, restricting privileges and unsigned presets. Update only server-side secret storage. Verify with an approved disposable image in isolated staging, including upload, replacement, signed deletion of that fixture and asset delivery. Disable the former key immediately after cutover, check consumers and review change history. Do not remove existing assets.
4. Verify fresh connections, administrative login, inquiry privacy and logs. Confirm the provider shows obsolete credentials disabled. If cutover fails, keep release on hold and issue a fresh replacement through the operator account. Never restore an exposed credential. Document completion, approvers and exceptions without credential values.

Provider references include [Neon role management](https://neon.com/docs/manage/roles), [PostgreSQL privileges](https://www.postgresql.org/docs/current/sql-grant.html) and [Cloudinary credential security](https://cloudinary.com/documentation/how_secure_are_my_api_credentials).

## Recovery

The local user-only .missing-era-private directory, outside app, holds DPAPI envelopes for migration access, a copy of the existing MFA key and an independent snapshot key. Snapshots use authenticated AES-256-GCM encryption and a fresh nonce per file. The restore action reads the newest snapshot and rebuilds it in fresh in-memory PostgreSQL with the included migrations. PGlite 0.6.3 is installed only under .local/recovery. A fresh machine needs that isolated tool and a separately authorized recovery key. The drill compares all application rows and does not contact Neon during restore.

This is a small-dataset logical drill. It excludes database roles, provider configuration, migration ledger, QA schemas and Cloudinary media. The same Windows profile could lose access to both envelopes and snapshots. Escrow MFA and backup keys separately in a restricted, audited off-device vault. Verify retrieval by a second approved operator. Confirm [Neon restore window](https://neon.com/docs/introduction/restore-window), automated retention and recovery targets. Restore a selected point into an isolated branch with external sends disabled. Check counts, public visibility, audit continuity, roles and MFA. Measure recovery time and data loss, reconcile writes, revoke stale sessions and document the outcome. Never overwrite the source database.

## Alerts and delivery

Run `node scripts/security-alerts.mjs` for one read-only check or add `--watch` under a supervised service to check every minute. A 15-minute window flags four failed logins, three denied accesses, any throttled login, staff account change, recovery or mail failure. Output includes only event categories, counts, state and time. Single-check exit codes are 0 for clear, 2 for alert and 1 for monitoring failure. Route output and missing heartbeat events to a designated on-call service. Watch mode emits state changes, so use a separate process health check. Also monitor provider logs for failed access, database changes, and upload anomalies. Confirm receipt, escalation and acknowledgment using a synthetic notification before launch.

Verify the sender domain and DNS in [Resend](https://resend.com/docs/dashboard/domains/introduction). Set a sending-only key, EMAIL_FROM and CONTACT_NOTIFICATION_EMAIL in server-only storage. Set DELIVERY_TEST_RECIPIENT temporarily to a consenting monitored inbox. Run `node scripts/mail-check.mjs` first. With explicit delivery authorization, add `--send` once. Confirm provider delivery events and actual inbox receipt. Record the timestamp and delivery outcome without addresses or message bodies. Clear temporary settings. Check uncertain deliveries before retrying.
