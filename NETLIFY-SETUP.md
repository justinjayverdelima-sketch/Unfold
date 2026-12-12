# UNFOLD: Netlify preparation

Prepared December 12, 2026. Repository: justinjayverdelima-sketch/Unfold.
Target backend only: wyymhlrjmugyvgbxqbkd. Free plan only.

## Keep hosting inactive

No Netlify site was created or deployed during this preparation. Do not import
and deploy the repository yet. If a site already exists, stop builds in
Project configuration > Build & deploy > Continuous deployment > Build settings
and disable branch deploys/Deploy Previews. Stopping builds does not remove any
previously published deployment; an existing public site must separately remain
disabled. A URL with no navigation link is not private access control.

The build rejects Netlify's NETLIFY=true environment unless
UNFOLD_HOSTING_APPROVED=true is explicitly present. Leave that variable unset
until the canonical hostname/origin settings are prepared and explicit user
approval for a limited verification deployment is obtained. This blocks
initial/preview builds, not access to any already published files. Do not bypass
it using manual dist uploads. No paid password-protection feature is required or
enabled by this configuration.

## Exact dashboard build settings, when activation is approved

| Setting | Value |
|---|---|
| Plan | Free; no paid add-ons or upgrade |
| Git provider/repository | GitHub / justinjayverdelima-sketch/Unfold |
| Production branch | main |
| Base directory | Repository root (leave empty) |
| Package directory | Leave empty |
| Build command | npm run build |
| Publish directory | dist |
| Functions directory | Leave unset; backend functions stay in Supabase |
| Node | 24, specified in netlify.toml |
| Install | Netlify dependency installation using package-lock.json; NPM_FLAGS=--ignore-scripts |
| Pretty URLs | Enabled in netlify.toml |
| Deploy Previews / branch deploys | Disabled |
| UNFOLD_HOSTING_APPROVED | Unset until explicit approval for a limited verification deployment |

netlify.toml is checked against tools/netlify-config.mjs during every build.
Only the 34-file public allowlist is written to dist. No dependency, editor state,
SQL, tests, internal documentation, Graphify output, source maps, credential file,
or build helper is published. Existing source _headers/_redirects are excluded;
the TOML is the sole Netlify policy. vercel.json is retained as historical provider
configuration, checked for consistency, and excluded from dist.

CSP (including upgrade-insecure-requests), HSTS, anti-framing, nosniff, referrer and
permissions policies are preserved. Assets use public max-age=3600 with
revalidation; each non-asset URL uses no-store, with noindex on admin pages.
Directory login routing uses Pretty URLs. Netlify normalizes trailing slashes
before redirect matching, so the old slash-only redirects are deliberately not
copied: explicit forced slash redirects can loop. No SPA catch-all is added;
unknown/private URLs must return 404.

## Intended production hostname — assignment not confirmed

The owner supplied `unfold-justin.netlify.app` as the intended hostname. DNS
resolves to Netlify, but HTTPS currently returns 404, so assignment to an active
Netlify site is not confirmed. No Netlify, Supabase or Cloudflare setting was
changed. Do not deploy or configure the candidate until Netlify confirms the
assignment and the user explicitly approves a limited verification deployment.

Once confirmed, use only these exact production values:

- Origin: `https://unfold-justin.netlify.app`
- Hostname: `unfold-justin.netlify.app`

In UNFOLD's Supabase Authentication > URL Configuration:

- Site URL: `https://unfold-justin.netlify.app`
- Redirect URL allow list: `https://unfold-justin.netlify.app/admin/`
- Retain the existing exact localhost test redirect only while local testing is
  still needed; remove it when local testing is retired. No wildcard redirects.

In UNFOLD Edge Functions > Secrets, set `ALLOWED_ORIGINS` to
`https://unfold-justin.netlify.app`. If approved local testing must continue,
append only the existing exact localhost/127.0.0.1 origins, comma-separated.
Keep TURNSTILE_SECRET_KEY and RATE_LIMIT_SECRET in Supabase only. Do not change
built-in secrets, RLS, administrator allowlisting, private Storage, registration
settings or rate limits.

In Cloudflare Turnstile > existing UNFOLD widget > Settings > Hostname Management,
add `unfold-justin.netlify.app` only. Do not add netlify.app, a wildcard, scheme,
path or port. Cloudflare also authorizes subdomains of a configured hostname, so
choose the narrowest actual hostname. Retain localhost only while needed for
approved local testing. Keep Auth's existing Turnstile CAPTCHA enabled. The
public site key remains in config.js; its secret never belongs in GitHub, Netlify
settings or frontend files.

No privileged environment variables are needed on Netlify for this static site.
The existing public Supabase URL/publishable key remain unchanged in config.js.
No remote Auth, secret or Turnstile setting was changed by this preparation.

## Gates and eventual hosted verification

### Essential before requesting a limited verification deployment

- Confirm Netlify assigns the owner-intended `unfold-justin.netlify.app` hostname
  and serves it over HTTPS; DNS resolves to Netlify, but the current HTTPS response
  is 404. Then configure the exact Supabase Auth Site URL/redirect, Edge
  `ALLOWED_ORIGINS`, and Turnstile hostname above. These settings are not applied.
- Manual cleanup of the disposable harness-created records is complete and
  verified; the harness `cleanup` result remains PENDING/not-run, not a test PASS.
  Preserve all user content.
- Keep Deploy Previews and branch deploys disabled. Obtain explicit user approval
  for the limited verification deployment before setting
  `UNFOLD_HOSTING_APPROVED=true`. Its generated Netlify URL is public even if it
  is not announced.

### Essential before promoting the public portfolio

- On the explicitly approved first deployment, run one bounded smoke check: TLS
  and the shared
  security/cache headers, `/` and `/admin/` routing, representative internal-path
  404s, public published-only reads, anonymous draft/private-media denial, and the
  admin login/CMS boundary. Verify contact CAPTCHA works on the exact hostname.
  Reuse the already-passed hosted image matrix, contact replay/control, RLS,
  function, and static build evidence; do not repeat those suites.
- If an essential check fails, keep the deployment restricted or disable access
  while correcting it; do not present it as the public portfolio until the bounded
  smoke check passes.

The current evidence and the decision to keep activation blocked are in
[PRE-DEPLOYMENT-REPORT.md](PRE-DEPLOYMENT-REPORT.md). Actual CDN behavior cannot
be verified until the intended hostname is assigned and an explicitly approved
site is deployed.

### Optional defense-in-depth, not release blockers

The following are useful follow-ups for this personal portfolio but are not
reasons to keep adding release gates: a real disposable non-admin login, valid-
CAPTCHA bad-password/Auth-throttle trial, wall-clock JWT/eight-hour expiry,
captured-token logout replay, another fresh-token race beyond existing atomic
claim/concurrency evidence, hosted reorder testing, and real-device performance
sampling. Keep any result marked pending unless it is actually exercised.
The current grandparent refresh-token reuse rejection is supported by hosted Auth
error-code evidence; the post-reuse current-token/access-token assertions remain
pending and must not be reported as passes.

When performing the approved production smoke check, verify the HTTPS certificate
and headers on `/`, `/config.js`, `/admin/`, `/admin/login/`, and an asset; test
both slash/no-slash admin URLs; and confirm `/.env`, `/.git/config`,
`/netlify.toml`, `/vercel.json`, `/tests/security.test.mjs`, `/tools/build.mjs`,
`/supabase/SETUP.md`, `/NETLIFY-SETUP.md`, and source-map URLs return 404. No
privileged credentials should appear in deployed bundles. Record only sanitized
results and retain deployment restrictions on any failure.

Rollback: stop builds; disable access to a faulty hosted site rather than relying
on stopped builds alone. Revert the reviewed Git commit to restore prior source,
then test before any approved redeploy. No database rollback is required for this
configuration-only change. Do not revert user-created content.

References: [Netlify file configuration](https://docs.netlify.com/build/configure-builds/file-based-configuration/),
[trailing slash behavior](https://docs.netlify.com/manage/routing/redirects/redirect-options/#trailing-slash),
[stop builds](https://docs.netlify.com/build/configure-builds/stop-or-activate-builds/),
[Supabase redirects](https://supabase.com/docs/guides/auth/redirect-urls),
[Turnstile hostnames](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/).
