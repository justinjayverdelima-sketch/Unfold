# UNFOLD: setup and release gate

Status: the reviewed migration and three functions are deployed to the existing
Unfold project `wyymhlrjmugyvgbxqbkd`. The frontend uses its publishable key.
The Free-plan leaked-password warning is explicitly accepted for live testing;
see **VERIFICATION.md** for passed and pending checks.
Auth/CAPTCHA/secrets and administrator setup require the exact manual steps in
**LIVE-SETUP.md**. The website has not been deployed. MEMOIR and STILL are untouched.

## 1. Existing isolated project

Use only the authenticated `supabase-unfold` MCP server scoped to
`wyymhlrjmugyvgbxqbkd`. Do not create another project. Confirm its API URL before
remote operations. Never use the old connector or access MEMOIR/STILL.
Keep any database password in your password manager, never source or chat.

The Supabase CLI path is blocked and must not be retried. Use the scoped MCP
`apply_migration` and `deploy_edge_function` tools for approved remote work.

The migration creates chapters, projects, memories, profile, media, contact
messages, a private administrator allowlist, and a private Storage bucket.
It seeds only section names and an empty draft profile. No personal experiences
or public contact details are invented. All exposed tables have RLS.

## 2. Auth configuration and administrators

The homepage has a discreet entry point: activate only the first **A** in
**A PERSONAL ARCHIVE** three times within 1.5 seconds. Other clicks or leaving
the window reset the sequence. Mouse clicks, touch taps, and keyboard activation
work. A centered dialog reuses the dedicated `/admin/login/` authentication
controller; it supports Escape, backdrop, and close-button dismissal. The label
is also available in the mobile header. Closing clears the password and cancels
any pending redirect. This gesture provides no security: both entry points check
Supabase Auth and the trusted administrator RPC, and existing RLS still controls
every database/storage operation. Neither path bypasses CAPTCHA or account limits.

In the **UNFOLD** Auth settings:

- Enable email/password; disable public sign-ups and anonymous sign-ins.
- Disable unused social, phone, and passwordless providers/flows. There is no
  registration or invitation flow in the public application.
- Set the exact HTTPS Site URL and allowed redirect `/admin/`; do not use wildcards.
- Use JWT expiry 600 seconds, refresh rotation enabled, reuse interval 10 seconds.
- Set sign-in rate limit to **5 per 5 minutes per IP** (or stricter as appropriate).
- Enable Turnstile CAPTCHA for Auth. Configure a domain-restricted widget for the
  production hostname, then put its **public site key** in `config.js`. Put its
  **secret key** only in the Auth dashboard/Edge secrets, never in frontend files.
- Configure leaked-password protection if available on the plan. Strong unique
  administrator passwords (at least 12 characters) are required.

`supabase/config.jsonc` records corresponding **local** settings. Local config
does not silently change hosted settings. Review `supabase config diff
--remote=<UNFOLD_REF>` before any approved config push. Replace localhost URLs
with production URLs before pushing config. Do not push local development URLs.

Create administrator accounts through the trusted UNFOLD Dashboard Auth Users
screen or server-side Admin API. Do not send passwords in chat or hardcode them.
Copy the chosen user's UUID and execute this in the trusted UNFOLD SQL editor:

```sql
insert into private.admin_users(user_id) values ('<AUTH_USER_UUID>');
-- To revoke immediately, even with an unexpired JWT:
update private.admin_users set disabled_at=now() where user_id='<AUTH_USER_UUID>';
```

No client role may mutate the allowlist. Policies never trust user-editable
metadata. The private lookup also verifies the JWT expiry, an existing
`auth.sessions` row, `not_after`, and an eight-hour absolute session age. Removing
a session or disabling the allowlist entry immediately denies privileged DB and
Storage access. The SDK refreshes short-lived JWTs automatically, stores tokens
in **per-tab sessionStorage**, and rechecks access on focus, every minute, and
before mutations. The dashboard is a UI guard; RLS is the authorization boundary.

## 3. Edge Functions and media boundary

Set server-only secrets in the **new** project:

- `ALLOWED_ORIGINS`: comma-separated exact origins, e.g. `https://your-domain`.
- `TURNSTILE_SECRET_KEY`: the domain-restricted Turnstile secret.
- `RATE_LIMIT_SECRET`: at least 32 random bytes, generated outside the public root.

Supabase injects its server URL, anon key, and service-role key into Edge Functions.
They are used **only** in the server-side files under `supabase/functions/`.
The publishable key is the only browser key. Do not copy service keys to config.

The reviewed `admin-media`, `public-media`, and `contact` functions have been
deployed through `supabase-unfold`, each at version 1. Do not redeploy via CLI.

All three functions have gateway `verify_jwt=false` by design: `admin-media`
validates the bearer token with Auth `getUser` and the trusted `is_admin` RPC
itself; `public-media` delivers only RLS-visible published media; `contact` is
public but requires a valid domain/action-bound Turnstile token and server-side
rate limits. Never remove these checks when gateway verification is disabled.

All files remain in private `unfold-media` storage. Anonymous users have **no raw
Storage SELECT policy**, so they cannot download drafts or mint signed URLs.
Public delivery checks published-parent RLS before and after download and returns
`Cache-Control: no-store`. A reader can always retain an already downloaded public
image; unpublishing prevents subsequent authorized delivery, not past copies.

Only `admin-media` writes media metadata and Storage objects. It requires a draft
parent, validates MIME, bounded request/file sizes, canonical UUID object names,
and an opaque single-frame WebP container (maximum 2400px and 2MB). The browser
decodes JPEG/PNG/WebP, bounds dimensions, flattens transparency onto cream,
resizes, and re-encodes pixels. SVG, GIF, animation, scripts, and metadata-bearing
containers are rejected. This is image validation, **not a malware scanning service**.
There are no public buckets or public signed URLs. Deleting an entry in the CMS
removes its objects first; direct SQL deletes may leave private orphan objects
requiring trusted cleanup.

## 4. Public configuration and static hosting

In `chapters-globe/config.js`, set only the new project's verified name/ref,
`https://<UNFOLD_REF>.supabase.co`, `sb_publishable_...` key, and public Turnstile
site key. Blank configuration deliberately disables login. The public site uses
local placeholders in unconfigured/offline preview; once configured, successful
reads use only published data. Missing published memories render the empty state.

Run `npm.cmd run serve` or use the scoped VS Code Live Server. Only **chapters-globe/**
may be the hosting publish directory. Never serve the workspace root: it contains
development fixtures, migrations, node_modules, `.env`, and test database files.
Native directory indexes support `/admin/login/`; `_redirects` supports the
slashless form on Netlify/Cloudflare-compatible static hosts. Configure equivalent
directory redirects, `_headers` security headers, and private no-store responses
on other hosts. Do not use an SPA fallback for private pages.

Production requires forced HTTPS at the host, correct TLS, HSTS, and the supplied
CSP. The app refuses non-HTTPS API access outside loopback development. Do not
deploy until the final hosted checks below pass. The public site intentionally
has no login link. `robots` directives reduce indexing; they are not access control.

## 5. Editing behavior

The manager covers five academic chapters, Memories, About Me, and Contact.
Section forms edit published titles/reflections; entry forms create projects or
memories, preview safely as text, upload/replace images, reorder, draft, publish,
and delete. Published entries are saved as drafts **before** images change; a
failed publish leaves the entry private. This deliberately unpublishes the old
version during a save rather than exposing an unfinished revision. A memory must
have a photo before the UI publishes it. Order swaps use a transaction-bound RPC.

About Me and Contact manage the singleton profile. Published name, bio, public
email, and HTTPS website appear within the existing Contact view; no eighth globe
item or replacement of the Memories route is introduced. Contact messages
are readable only in the admin inbox and may be marked read/unread/archived or
deleted. Public submission is disabled until a Turnstile site key is configured.
Limits are five requests/hour by HMAC-hashed IP and by email, plus CAPTCHA and
request/input bounds. Verify which proxy address headers your deployed gateway
overwrites; do not weaken CAPTCHA or treat user-supplied forwarding headers as
proof of identity. The limiter deletes stale two-hour records during use.

## 6. Verification and release gate

Local commands:

```powershell
npm.cmd test
npm.cmd run test:policies
npm.cmd run test:ui
npm.cmd run serve
```

The policy test uses a separate password-protected PostgreSQL cluster bound only
to localhost. It applies the exact migration to minimal Supabase auth/storage
fixtures, then checks real grants/RLS for anonymous, non-admin, admin, revoked,
logged-out, and expired sessions, published/draft parent visibility, private
Storage, CRUD/publish/reorder/delete, and contact rate limiting. Browser fixture
tests in `tests/cms-browser.mjs` exercise UI behavior with mocked Auth/API responses
and write screenshots/results under `.checks/`. They require Node 24+ and local
Chrome or Edge. Neither
fixture is a substitute for the following **hosted tests**:

- Wrong email and wrong password return the same generic UI message; Auth returns
  rate limiting after configured attempts; public signup and anonymous sign-in fail.
- An explicitly created non-admin can authenticate but cannot open the dashboard,
  invoke admin media operations, read drafts/inbox, or mutate any CMS table.
- An allowlisted admin can log in, upload a real image, preview, edit, reorder,
  draft, publish, replace media, and delete across all sections.
- As anonymous and as non-admin, raw private Storage downloads and signed URL
  creation fail, including known published object paths. Draft public-media IDs
  return 404; published IDs deliver WebP; unpublish returns 404 on subsequent reads.
- Reject SVG, disguised/truncated/oversized uploads, bad dimensions, excessive
  requests, malformed fields, invalid/expired/wrong-host CAPTCHA, and forged roles.
- Test profile publishing and inbox permissions; public contact submission with a
  real Turnstile challenge persists once, cannot be read publicly, and rate limits.
- After global logout, replay the previous access token: admin RPC/mutations and
  private Storage must fail. Also test expired JWT, removed session, disabled admin,
  eight-hour hard bound, refresh, network failure, and two simultaneous editor tabs.
- Verify CSP, HTTPS redirect, no-store, mobile login/dashboard layouts, image
  compression, font/logo visibility, all globe routes, gallery scrolling, and lightbox behavior.
- Run Supabase Security Advisors against **UNFOLD** and resolve relevant findings.

No hosted tests are marked passed until they have actually run. Never put real
credentials in test fixtures or report successful cloud integration based solely
on local tests. No deploy, commit, or push is authorized by this setup document.

References checked during implementation: Supabase's
[Auth sessions](https://supabase.com/docs/guides/auth/sessions),
[rate limits](https://supabase.com/docs/guides/auth/rate-limits),
[private Storage](https://supabase.com/docs/guides/storage/buckets/fundamentals), and
[CLI config](https://supabase.com/docs/guides/local-development/cli/config) docs.


## About Me profile extension

Reviewed migration `20261210161544_about_me_profile_fields` was applied only to
UNFOLD `wyymhlrjmugyvgbxqbkd`. It adds `background`, `interests`, `skills`,
`ambitions`, and `closing_message` to the existing singleton `public.profile`.
Each field is non-null, defaults to an empty string, and has a database length
constraint. Existing name/introduction/contact data, RLS, grants, and Storage
policies are unchanged. The existing `admin-media` function already supports
`kind=profile`; no function redeployment or privileged frontend key was needed.

Admin portrait changes save the shared profile as a draft, upload and validate
the replacement, remove prior profile images only after upload succeeds, and
publish last. About Me and Contact intentionally retain their existing shared
publication state and parent-section visibility checks.
