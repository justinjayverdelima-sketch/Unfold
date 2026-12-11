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
until critical gates are passed and hosting activation is approved. This blocks
initial/preview builds, not access to any already published files. Do not bypass
it using manual dist uploads. No paid password-protection feature is required
or enabled by this configuration.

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
| UNFOLD_HOSTING_APPROVED | Unset until the security gates and hosting approval |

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

## Exact production hostname configuration: pending actual hostname

No Netlify hostname is known yet. Do not paste a guessed domain, wildcard,
preview-deployment hostname or placeholder into a dashboard. Once the approved
canonical hostname is known, define ORIGIN as its exact https:// origin without a
trailing slash, and HOST as that same hostname without scheme, port or path.

In UNFOLD's Supabase Authentication > URL Configuration:

- Site URL: ORIGIN.
- Redirect URL: ORIGIN/admin/ (substitute the actual value).
- Retain the existing exact localhost test redirect only while local testing is
  still needed; remove it when local testing is retired. No wildcard redirects.

In UNFOLD Edge Functions > Secrets, set ALLOWED_ORIGINS to ORIGIN. If approved
local testing must continue, append only the existing exact localhost/127.0.0.1
origins, comma-separated. Keep TURNSTILE_SECRET_KEY and RATE_LIMIT_SECRET in
Supabase only. Do not change built-in secrets, RLS, administrator allowlisting,
private Storage, registration settings or rate limits.

In Cloudflare Turnstile > existing UNFOLD widget > Settings > Hostname Management,
add HOST only. Do not add netlify.app, a wildcard, scheme, path or port. Cloudflare
also authorizes subdomains of a configured hostname, so choose the narrowest
actual hostname. Retain localhost only while needed for approved local testing.
Keep Auth's existing Turnstile CAPTCHA enabled. The public site key remains in
config.js; its secret never belongs in GitHub, Netlify settings or frontend files.

No privileged environment variables are needed on Netlify for this static site.
The existing public Supabase URL/publishable key remain unchanged in config.js.
No remote Auth, secret or Turnstile setting was changed by this preparation.

## Gates and eventual hosted verification

Before activating hosting, close the existing server image-decoding/malicious
upload, consumed-CAPTCHA replay, interactive admin/non-admin authentication,
throttling, expiry and refresh-token replay gates. Existing reports remain the
release authority; local checks do not establish hosted CDN behavior.

When approved hosting is available, verify HTTPS/certificate and each security
header on /, /config.js, /admin/, /admin/login/, and an asset. Check cache rules
and both slash/no-slash admin URLs for successful loading without loops. Check
all eight folders, drag/hover/touch/reduced motion, Memories, About Me, CMS uploads
and publishing, contact/CAPTCHA and inbox. Confirm /.env, /.git/config,
/netlify.toml, /vercel.json, /tests/security.test.mjs, /tools/build.mjs,
/supabase/SETUP.md, /NETLIFY-SETUP.md and source-map URLs return 404. Test anonymous,
non-admin and draft-media denial against the exact backend. Scan deployed bundles
for privileged credentials. Record failures and retain hosting restrictions.

Rollback: stop builds; disable access to a faulty hosted site rather than relying
on stopped builds alone. Revert the reviewed Git commit to restore prior source,
then test before any approved redeploy. No database rollback is required for this
configuration-only change. Do not revert user-created content.

References: [Netlify file configuration](https://docs.netlify.com/build/configure-builds/file-based-configuration/),
[trailing slash behavior](https://docs.netlify.com/manage/routing/redirects/redirect-options/#trailing-slash),
[stop builds](https://docs.netlify.com/build/configure-builds/stop-or-activate-builds/),
[Supabase redirects](https://supabase.com/docs/guides/auth/redirect-urls),
[Turnstile hostnames](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/).
