# TerraBuild — authentication and privacy update

This supersedes the former local-preview authentication handoff. OnSpace Cloud is enabled and ready. No production credentials or test passwords have been committed or displayed.

## Pages preserved and updated
- Public pages: `/`, `/about`, `/services`, `/resources`, resource details, `/properties`, property details, `/contact`, `/terms`, `/build-status`.
- Account pages: `/login`, `/admin-login`, `/register`, `/forgot-password`, `/reset-password`, `/change-password`.
- All eight `/:role/dashboard` workspaces, distinct sidebar module routes, profile and notification pages remain.
- `/development/demos` exists only in development builds and only shows its panel after valid login.

## Implemented account flows
- Desktop and mobile navbar Login buttons; authenticated users see their workspace/profile control instead of public login/register controls.
- Email or username plus password login, show/hide password, validation, request loading, duplicate-submit prevention and generic invalid-credential errors to reduce account enumeration.
- Backend password authentication through `terrabuild-auth`; passwords are hashed/verified by OnSpace Cloud Auth, never stored as plaintext by TerraBuild.
- Single-use server-generated six-digit visual CAPTCHA with a five-minute lifetime and database-backed per-identity/per-request-source rate limits.
- Application session grants issued only after CAPTCHA, password, active account, role and demo-environment checks. A direct Cloud Auth password login cannot bypass the application session gate.
- Backend-verified roles from `terrabuild_accounts`, not mutable user metadata, browser storage or login role selection.
- All eight dashboard layouts deny missing, invalid, recovery-only and wrong-role sessions. Roles are rechecked against the backend on restoration, Auth events, visibility changes and every minute.
- Separate administrator login rejects non-admin credentials on the server. No public admin registration. Legal/admin provisioning is operator-only.
- Public six-role signup uses OTP email verification followed by setting a password and a server-validated role assignment. Unique username and mobile constraints back registration checks.
- Forgot/reset password uses emailed recovery OTP; change password requires the current password plus CAPTCHA. Password updates revoke application and refresh sessions before returning to Login.
- Remember me selects SDK-managed persistent token storage; otherwise browser-session storage is used. No password is persisted.
- Confirmation-based logout revokes application access, signs out account refresh sessions and clears customer-query caches. Thirty-minute inactivity handling is included.

## Customer Contact
- Login is required before customer account details, role guidance or the enquiry form are shown. Login initiated from Contact returns to Contact.
- Authenticated customers see only their own name, email and role information, not other customers’ details.
- Enquiries save to Cloud and are linked to the authenticated user; owner/admin RLS controls reads, and insertion requires the authenticated email and user ID.
- Recent enquiries are loaded through React Query with loading, empty, retry and error states.
- Isolated demo users cannot access production contact enquiries.
- Email delivery and a staffed support response are not configured. The UI states this explicitly.

## Development demos
- Removed the old `terrabuild-demo` browser session and all password-free role switching.
- Public Login no longer lists demo accounts or passwords. Public investor/features/footer links now direct users to normal login.
- Development panels require an existing authorized login, an isolated account for the selected role, its password, and CAPTCHA.
- The server additionally verifies the current actor’s application-authorized session and a privately configured exact-origin development allowlist.
- No demo users were automatically seeded. Database verification found **zero** TerraBuild role accounts. Operator provisioning is required; see `AUTH_SECURITY.md`.
- Keep `TERRABUILD_DEVELOPMENT_ORIGINS` unset on a production backend. Build-time `DEV` controls the panel but is not the server security boundary.

## Database tables created
1. `terrabuild_accounts`: trusted roles, usernames, account details, activation and isolated-demo flag; links to existing `user_profiles`.
2. `terrabuild_contact_messages`: private account-linked enquiries.
3. `terrabuild_captcha_challenges`: private hashed answers and expiration.
4. `terrabuild_captcha_uses`: unique successful consumptions to prevent replay.
5. `terrabuild_security_requests`: private, hashed request identifiers for rate limiting.
6. `terrabuild_login_sessions`: service-issued CAPTCHA-verified password session grants.
7. `terrabuild_revoked_sessions`: immediately invalidated application sessions.

All seven tables have RLS. No anonymous write policies exist. No client write policies exist for role assignments, CAPTCHA state or session grants.

## Database checks actually executed
- All seven new tables have RLS: **true**.
- Client role-write policies: **0**.
- Client session-grant/revocation policies: **0**.
- Client CAPTCHA/security-table policies: **0**.
- Anonymous customer-message policies: **0**.
- Anonymous role-context RPC privilege: **false**.
- Anonymous logout RPC privilege: **false**.
- Authenticated client CAPTCHA-consumption RPC privilege: **false**.
- Public registration backend role allowlist excludes admin/legal: **true**.
- Password-session gate without JWT credentials: **false**.
- Role-context row count without JWT credentials: **0**.
- TerraBuild account rows created: **0**; no synthetic success or seeded-login claim.

## Tests not run
No terminal, browser automation or external POST execution tool was available. Compilation, Edge Function deployment, real email delivery, actual registration/login, session restoration, all eight role credentials, CAPTCHA replay under real requests, recovery, logout and customer-message owner/admin isolation have **not** been independently tested. The Edge Function was not available for log inspection before the final changes take effect. No end-to-end or browser test is claimed as passed.

`/build-status` has explicitly labeled local validation checks, not security/integration tests.

## Required operator setup
- Ensure Cloud email/OTP/signup and recovery templates include `{{ .Token }}` and that delivery works. Current configured code length is four digits; forms use four digits.
- Verify deployed `terrabuild-auth` availability after code changes take effect.
- Privately provision legal/admin users and optional development test users; assign trusted rows in `terrabuild_accounts`.
- On isolated development infrastructure only, set `TERRABUILD_DEVELOPMENT_ORIGINS` to exact permitted preview/development origins. Never add a production origin.
- Review backend password requirements, security-record retention, production privacy terms and all browser/security tests before customer launch.

## Preserved limitations
Real-estate module records, charts, approvals, payment rows, bookings, visit requests and document metadata remain illustrative local samples. They do not become live transactions simply because login is now integrated. Full relational domain CRUD, cross-user booking constraints, secure uploads, payment collection, genuine analytics, AI, notification delivery and legal verification remain separate work. Local sample-storage keys for workspace records, notifications, audit events and document metadata are now scoped by account ID; localStorage remains inappropriate for sensitive production records.
