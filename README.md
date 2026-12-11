# UNFOLD

Vanilla HTML, CSS, and JavaScript personal archive with eight globe destinations,
Memories, Behind the Pages, and a private Supabase CMS. Preserve the existing
cream, Bodoni, pastel folders, grid, and motion system.

## Release status

**NOT READY FOR DEPLOYMENT.** Read [PRE-DEPLOYMENT-REPORT.md](PRE-DEPLOYMENT-REPORT.md)
and [verification evidence](supabase/VERIFICATION.md). Local improvements are
prepared; outstanding live security gates must pass before deployment approval.

## Structure

```text
chapters-globe/   Website source, public config, admin UI, assets and font license
tools/           Local server, allowlisted production build and verification tools
tests/           Unit, PostgreSQL, browser and live HTTP checks
supabase/        Reviewed migrations, Edge Functions and backend setup/evidence
vercel.json      Reviewed Vercel build, routes, cache and security header policy
dist/            Generated public release files only (ignored)
.checks/         Local sanitized reports and disposable test artifacts (ignored)
.preview/        Isolated public-only sharing previews (ignored)
graphify-out/    Generated code graph (ignored)
```

No source directories or existing user-created media were deleted or relocated.
Seven verified-unused illustrations were removed from the website source.
Production is built from an explicit allowlist; local checks, previews, reports,
and browser profiles are excluded from deployment.

## Local commands

Use `npm.cmd` on Windows; do not weaken PowerShell or Application Control policies.
Install pinned dependencies with `npm.cmd ci --ignore-scripts` on a trusted machine.

```powershell
npm.cmd run build
npm.cmd run serve:production  # http://127.0.0.1:5502, public output only
npm.cmd test                # rebuild + unit/security/production-boundary tests
npm.cmd run test:policies   # disposable local PostgreSQL, never hosted Supabase
$env:UNFOLD_TEST_ROOT='dist'
npm.cmd run test:ui         # isolated browser; Auth/Data API mocked
npm.cmd run test:production # production CSP, layouts and local performance samples
npm.cmd run audit:release   # sanitized secret-pattern and size inventory
npm.cmd audit
```

The browser fixtures use blank or synthetic configuration, not real administrator
credentials. Test-browser native subprocesses may require the normal host runtime;
never disable browser or Windows security controls. The optional local PostgreSQL
fixture requires PostgreSQL 18 or `UNFOLD_PG_BIN` pointing to a compatible install.

The full source server remains `npm.cmd run serve` (default port 5500; set `PORT`
for 5501). Keep it separate from the existing public-only forwarding preview.
Do not forward the authenticated CMS development server publicly.

## Deployment configuration

Netlify is the selected hosting provider. Use repository root, build
`npm run build`, and publish **dist**. See [NETLIFY-SETUP.md](NETLIFY-SETUP.md)
for exact dashboard settings and the pending production-hostname checklist.
`netlify.toml` is authoritative; the old source `_headers`/`_redirects` files are
excluded from output. The Netlify build is blocked by default until critical
security gates pass and hosting activation is approved. Leave
`UNFOLD_HOSTING_APPROVED` unset until then. No hosted site was activated.
`vercel.json` remains historical configuration. No privileged environment
variable belongs in Netlify for this static frontend.
`config.js` contains only public URL/reference, publishable key and Turnstile site key.
Server secrets remain exclusively in the authorized Supabase project.

The hidden A trigger is navigation only. Direct `/admin/` and `/admin/login/` remain
publicly reachable login UI; trusted authorization protects data and operations.
About Me and Contact retain their shared profile/publication state.

No production domain is selected. After approval, configure only the actual HTTPS
origin in Auth redirects, Edge `ALLOWED_ORIGINS` and Turnstile hostname settings.
See the exact checklist and rollback procedure in the pre-deployment report.
