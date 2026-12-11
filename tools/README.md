# Local development boundary

## Temporary public-only preview

Run `npm.cmd run preview` with port 5500 available. It builds a new isolated
`.preview/unfold-*` directory and serves it at `http://127.0.0.1:5500`.
The exact directory and public file manifest are recorded outside the HTTP root
in `.checks/preview-build.json`. Only the generated manifest's files are served.
Generated previews are excluded from Git and Graphify.

The preview uses unchanged local `data.js`, `script.js`, and styling, with the
admin trigger/modal and backend bootstrap removed from its copied HTML. Required
assets and the font license are copied; admin pages, credentials, config modules,
Supabase SDK, migrations, environment files, tooling, and Graphify output are not.
There is no contact form or backend connection. The original website is unchanged.

In VS Code, open **Ports**, select **Forward a Port**, and enter **5500**.
For a shareable temporary preview, set that port's **Port Visibility → Public**
and copy its forwarded address. Complete any required account sign-in yourself.
Keep VS Code and this server running while sharing. Use **Stop Forwarding** when
finished; do not forward the regular development server or another project.

Verification: `node tests/preview-check.mjs` checks every preview file and blocked
private path. `node tests/preview-browser.mjs` checks public routes, local assets,
gallery/lightbox, mobile layouts, and absence of backend requests against the
running preview. Results/screenshots are under `.checks/` and are never served.

## Full local development

## Production delivery boundary

Use `npm.cmd run build` from the workspace root and serve the allowlisted `dist/`
output with `npm.cmd run serve:production` (localhost port 5502 by default).
`vercel.json` sets the production build/output, exact-project security policy,
cache behavior and admin redirects. `_headers` and `_redirects` in source are
legacy provider helpers and are not copied into production output.

Both local servers now deny source README/provider helpers and unlisted files.
The build excludes seven verified unused illustrations without deleting their
source originals. Build manifests, ownership markers, test profiles, reports and
environment files remain outside the served output. See the workspace README
and pre-deployment report before any publication; deployment is not yet approved.

## Full source development

Run `npm.cmd run serve` from the workspace root. It serves **only** `chapters-globe/`
on `127.0.0.1:5500`; the database migrations, test credentials, `.env`, tools,
node_modules, and editor settings stay outside the HTTP root. VS Code Live Server
is also scoped to `/chapters-globe` and localhost. Never publish the workspace root.

`npm.cmd run build:client` regenerates the locally bundled, pinned Supabase SDK.
`npm.cmd test` runs image-boundary/static security tests. `npm.cmd run test:policies`
starts a separate temporary PostgreSQL cluster, generates a random test password,
applies the exact migration against Supabase-compatible auth/storage fixtures,
executes RLS tests, and stops that cluster. Set `UNFOLD_PG_BIN` if PostgreSQL is
installed elsewhere. Logs are under `.checks/policy-pg-*/results.log`.

These fixtures test PostgreSQL enforcement, not GoTrue or the Storage HTTP server.
Hosted Auth, Storage, CAPTCHA, and Edge Function verification is a separate release
gate documented in `supabase/SETUP.md`.
