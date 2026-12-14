# TerraBuild account security — operator guide

## Trust boundaries

The React application is not the authorization boundary. Production access depends on Cloud Auth JWT validation and database functions/policies.

1. The login form supplies email/username, password and a single-use CAPTCHA proof to the `terrabuild-auth` Edge Function.
2. The server rate-limits requests using hashed identifiers, consumes the CAPTCHA, authenticates the password with Cloud Auth and loads the trusted account role.
3. The server rejects inactive, unauthorized-role or disallowed demo accounts before returning a usable application session.
4. A private `terrabuild_login_sessions` grant binds authorization to the Auth JWT's `session_id`.
5. `terrabuild_account_context` requires a confirmed email, a backend password, a signed password-authentication method reference and an unrevoked application session grant. Forged browser session objects, OTP-only sessions and direct Auth sign-ins without the gateway grant cannot unlock dashboards.
6. `terrabuild_has_role` adds current-role checks and denies demo users access to production customer enquiries.
7. Logout inserts owner-scoped revocations before signing out Cloud refresh sessions. Revoked application grants immediately fail the database access gate.

Never grant browser clients writes to trusted account roles, CAPTCHA answers, session grants or revocation tables. Never derive admin/legal authorization from `user_metadata`.

## Passwords and token storage

Passwords are sent only over the backend HTTPS authentication request and remain transient in form memory. Cloud Auth handles hashing and verification. TerraBuild does not implement a separate password database or frontend hashing scheme.

The one Supabase-compatible client uses PKCE, automatic refresh and SDK-managed token storage. Without Remember me, sessionStorage is used; with Remember me, localStorage is used. These are not HttpOnly cookies and do not eliminate XSS risks. Maintain safe rendering, dependency hygiene and appropriate deployment security headers. Customer-supplied text is rendered as React text, not HTML.

Cloud refresh-token revocation and access-token expiration are distinct. Application registry revocations make TerraBuild role/data access fail immediately even if an Auth access token has not yet expired. Backend role changes and account deactivation are applied in data policies immediately; the dashboard UI rechecks at least every minute and on visibility/Auth events.

## Email and recovery setup

Cloud → Users/Auth settings should have email authentication and signup enabled, with anonymous accounts disabled. Current project settings specify a four-digit OTP and a one-hour expiration. Forms use four digits.

In Cloud → Emails, ensure both signup/OTP messages and password recovery messages include `{{ .Token }}`. These flows use code entry, not an unimplemented magic-link callback. Template editing may depend on the workspace plan. Verify actual delivery and permitted application site URLs before launch. If the template currently contains only a link, code entry cannot succeed until the code variable is included.

Public signup follows: send OTP → verify email → set password → complete trusted six-role registration → sign out → normal password login. The `terrabuild_complete_registration` RPC validates role/username/name/mobile and cannot update an existing user's role.

Recovery follows: request email without revealing account existence → verify recovery OTP → set new password → revoke application sessions and Cloud refresh sessions → log in again. Change password requires the current password and a fresh CAPTCHA first.

Consider increasing backend minimum password length to at least eight, enabling breached-password protection if available, and tightening account security settings in Cloud. The registration/password-update UI already enforces eight characters, uppercase and a number; normal login accepts existing backend-valid passwords of at least six characters.

## Provisioning legal and administrator accounts

There is no public registration path or public seeding endpoint for privileged accounts.

Authorized project operators must provision/invite the verified Auth user through supported Cloud user management or a trusted server-side Auth Admin API procedure. Keep the service-role credential server-side and do not place it in frontend source, a public endpoint or shared messages.

For the verified user's actual UUID:
- Ensure the linked `public.user_profiles` row exists.
- Create the corresponding `terrabuild_accounts` row with that `user_id`, a unique lowercase username, full name, the approved role (`legal` or `admin`), `active = true`, and `is_demo = false`.
- Use the user's privately established password for login. Do not publish administrator credentials.
- Test a non-admin account against `/admin-login` and the administrator dashboard/API boundaries.

Role assignments and activation are managed only by trusted operators. This update does not implement a public role-management API or convert the existing sample Admin user-management module into live administration.

## Isolated development demos

No demo passwords or auth users were seeded. No valid credentials are displayed publicly. The eight role configurations are owner, developer, buyer, investor, broker, contractor, legal and admin.

Use an isolated development backend or strictly isolated test dataset and privately provision one verified, password-bearing Auth account per needed role. Each account needs its own linked profile and trusted account row with `is_demo = true`. Do not grant a production administrator account demo access, reuse production passwords, or attach real customer information to demo records.

On that isolated backend only, set the server-side variable `TERRABUILD_DEVELOPMENT_ORIGINS` through Cloud → Secrets. Its value is a comma-separated list of exact allowed development/Live Preview origins, including scheme and port where relevant. Leave this variable unset on production; never include published production origins. This is an environment restriction, not a secret substitute for credentials, role checks or data isolation.

Development build behavior:
- Login first using a normally authorized account on the isolated environment.
- Open Contact's development panel or `/development/demos`.
- Select a role, then provide that isolated account's real email/username, password and CAPTCHA.
- The server verifies the existing actor session, environment, target role and target account's `is_demo` flag.
- A successful isolated session gets a DEMO MODE indicator and the target role's dashboard.

Production builds omit the demo route/panel, never show password-free demo buttons, and reject demo sessions in session restoration. Production customer-enquiry policies always deny demo accounts, including admin demos.

## CAPTCHA and rate-limit behavior

The server renders six numeric glyphs as SVG geometry rather than returning plaintext answer text. Answers are hashed with the random challenge identifier and stored only in an RLS-protected service-only table. A matching answer is accepted once using a unique consumption record. The challenge expires in five minutes. Incorrect credentials consume a previously valid challenge, so the UI requests a new one after a failed attempt.

The gateway allows 10 authentication/register/recovery requests per action and hashed subject in a 15-minute window and 40 challenge requests per request source. Advisory locks make each database rate-counter decision atomic. Verify that the deployment ingress supplies trusted, rewritten client-IP headers; client-controlled forwarded headers must not be relied upon as an identity guarantee.

A self-hosted visual CAPTCHA and rate limits are not a claim of advanced bot resistance or accessibility certification. Sophisticated OCR remains possible. The application-session registry prevents skipping the gateway to access TerraBuild data via direct Auth login. Evaluate a managed, accessible challenge provider if stronger anti-automation is needed.

Security tables are append-only during application operation. Establish an operational retention policy and use the Cloud Data dashboard for administrative retention/cleanup; no user records were deleted by this update.

## Customer messages

`terrabuild_contact_messages` accepts only an authenticated user's own `user_id` and JWT email and an approved active production role. Customers can read only their own messages; a separate administrator SELECT policy supports trusted admin review. No client edit/delete policy is enabled. The UI retrieves recent messages only for the current user.

A database-saved enquiry is not email delivery. No support email, office address or staffed response promise has been invented. Add an independently configured notification/delivery integration when required.

## Verification completed during editing

Executed SQL checks confirmed all seven new tables have RLS, no client role-write/session-grant policies, no anonymous role/logout execution, no client CAPTCHA consumption, a public signup allowlist excluding admin/legal, and zero granted role context without JWT credentials. Zero role-account rows were seeded. Network inspection found no requests at that point; the new Edge Function was not yet available for log inspection before final code deployment.

These are schema/privilege checks, not browser or end-to-end authentication tests. Compilation and runtime deployment have not been independently executed in this editing environment.

## Browser/security acceptance checklist — not yet run

1. Register each public role with a privately controlled email; verify OTP and confirm login redirects using the stored role.
2. Reject malformed email/username, incorrect password and unknown accounts without revealing account existence.
3. Reject admin/legal roles through the public registration RPC, including direct API attempts.
4. Test missing, incorrect, expired and replayed CAPTCHA; confirm rate limits and server-only answer/grant tables.
5. Call Auth directly with valid credentials but without the application gateway: role context and Contact data must remain inaccessible.
6. Open every role/dashboard/module route without login and with a different role; no protected content or private rows should be returned.
7. Log in with a privately provisioned admin; verify non-admin rejection by `/admin-login` and database policies.
8. Verify session restoration with Remember me on/off, token refresh, 30-minute idle handling and backend deactivation/role-change behavior.
9. Log out; reuse a prior application token in role/data requests and confirm its revoked grant is denied.
10. Test current-password confirmation, recovery OTP, password update, refresh-session revocation and login with the new password.
11. Use two customer accounts and an admin to verify enquiry owner/admin isolation, input limits, loading/error retry and absence of email-delivery claims.
12. Confirm production builds contain no demo route/panel and production backend has no allowed development origins.
13. Only on isolated development infrastructure, privately provision all eight test accounts and verify credential login, expected-role checks, DEMO MODE and inability to access production enquiry data.
14. Test mobile navbar, Contact return navigation, keyboard interactions, loading states, and refresh behavior in the deployed browser.
