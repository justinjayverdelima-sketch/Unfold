# UNFOLD pre-deployment report

## Current readiness reassessment — December 12, 2026, 10:23 Asia/Manila

**Do not activate Netlify yet; keep `UNFOLD_HOSTING_APPROVED` unset.** This
assessment supersedes the older pending lists below. It reuses the recorded
evidence rather than repeating successful audits or live tests.

### Essential controls with passing evidence

- The public build remains allowlisted to 34 files, the default Netlify approval
  gate is tested, and local production path/header checks passed. No site has been
  created, activated or deployed.
- Hosted RLS, published-only reads, private Storage, administrator allowlisting,
  anonymous HTTP denials and synthetic session-denial assertions passed. Existing
  real administrator CMS/login/logout and data cleanup evidence is retained in
  [supabase/VERIFICATION.md](supabase/VERIFICATION.md).
- The latest hosted administrator image matrix passed: valid WebP upload succeeded;
  corrupt, truncated, oversize, PNG, JPEG and wrong-MIME uploads were rejected;
  anonymous mutation was denied. See `.checks/live-security-summary.json`.
- The latest contact run passed the valid baseline, sequential and concurrent
  consumed-token replays, exact inbox counts, and a fresh valid control. The local
  eight-way claim race and hosted rolled-back claim/privilege checks also passed.
- Refresh rotation passed. The hosted Auth log window correlated with the
  grandparent replay contains one `refresh_token_already_used` and zero
  `refresh_token_not_found` events. The test interval was over the configured
  10-second reuse interval. This confirms the reuse rejection. The overall
  `refresh-replay` remains **PENDING** because the current-token and protected
  access-token follow-up statuses were not persisted; do not claim full session
  revocation was verified. The app's live-session authorization checks and hosted
  synthetic session-denial assertions remain in place.
- The accepted Free-plan leaked-password-protection warning is the only current
  Security Advisor warning; private-table informational notices are intentional.
  Registration/anonymous sign-in settings and password policy were user-confirmed.
- The temporary browser harness, generator, and local server route were removed;
  the old `5501` server process was stopped. Sanitized events and the evidence
  reporter remain. No completed security test was repeated.
- Manual hosted cleanup is complete: two disposable draft projects, two related
  media rows, two Storage objects, and three synthetic contact messages were
  removed. Follow-up marker queries returned zero across projects, memories,
  media, contact messages, Auth users, and Storage objects. No matching temporary
  Auth account existed; three unrelated bucket objects were preserved. The
  harness `cleanup` result remains PENDING/not-run and is not being reported as a
  test pass.
- The owner-supplied intended host is `unfold-justin.netlify.app`. DNS resolves
  to Netlify, but HTTPS currently returns 404, so assignment to an active Netlify
  site is not confirmed. Exact Supabase and Turnstile values are documented in
  [NETLIFY-SETUP.md](NETLIFY-SETUP.md), but no remote settings were changed.
- Final local verification passed: the production build emitted 34 allowlisted
  files (408,779 bytes), the source/production server boundary test passed 2/2,
  and the sanitized release scan found zero credential-pattern matches across
  155 current text files. A separate reachable-history scan found zero matches
  across 5 commits/131 Git blobs. No deployment was performed.

### Essential before public activation

1. Confirm Netlify assigns `unfold-justin.netlify.app` and serves it over HTTPS;
   DNS resolves to Netlify, but it currently returns 404. Then configure only the
   exact Supabase Auth Site URL/redirect, Edge `ALLOWED_ORIGINS`, and Turnstile
   hostname values in [NETLIFY-SETUP.md](NETLIFY-SETUP.md). Do not use a preview
   origin or wildcard. These settings have not been applied.
2. Keep Deploy Previews and branch deploys disabled. Before any deployment, obtain
   explicit approval for a limited verification deployment; the generated Netlify
   URL is public even if it is not announced.
3. On that approved deployment, verify TLS, security headers, cache policy, admin
   routes, internal-path 404s, CORS and exact redirects on the real host. This
   cannot be tested before a hostname/site exists.
4. Manual cleanup of the positively identified harness artifacts is complete and
   verified as described above. The harness `cleanup` result remains
   PENDING/not-run; do not relabel it as a pass.

### Defense-in-depth checks not required as release blockers

- A separate real disposable non-admin login; synthetic non-admin RLS checks and
  published/private boundaries already passed, while public registration is off.
- Valid-CAPTCHA wrong-password and empirical Auth sign-in throttling tests; the
  Auth settings were user-confirmed, CAPTCHA enforcement was exercised, and the
  configured service rate limits remain enabled.
- Waiting for real JWT expiry or the eight-hour session cap, replaying captured
  logout tokens, and completing the unpersisted post-reuse session assertions.
  The relevant Auth configuration and server-side session checks were verified;
  do not relabel these timed checks as passes.
- A fresh-token contact race beyond the consumed-token concurrency test and
  database atomic-claim contention evidence; hosted reorder and real-device FPS
  checks are functional/performance follow-ups, not security prerequisites.

For a personal college portfolio with a single allowlisted administrator, the
existing published-only data model, private media, server-side admin checks,
CAPTCHA/rate limits and tested upload validation are proportionate controls.
The remaining unverified checks are useful hardening evidence, not a reason to
add enterprise-scale release gates. **Do not activate hosting yet:** the
intended hostname's Netlify assignment and exact remote origin settings are
unconfirmed, and the user has not explicitly approved deployment. Cleanup is
complete. Once hostname assignment and settings are confirmed, a limited first
deployment for the essential host smoke check is justified with explicit
approval; do not treat optional defense-in-depth tests as prerequisites. Promote
it as the public portfolio only after that smoke check passes. This is not
evidence of an active critical vulnerability. No hosting was enabled.

Evidence: `.checks/live-security-summary.json`,
`.checks/critical-blockers-summary.json`, `.checks/contact-claims-db.json`,
`.checks/security-blockers-http.json`, and
`.checks/resumed-hosted-security.json`. Reproducible focused tests remain
`tests/contact-replay.test.mjs`, `tests/decode-webp.test.mjs`,
`tests/contact-claims-db.mjs`, and `tests/security-blockers-http.mjs`.
See [LIVE-SECURITY-VERIFICATION.md](LIVE-SECURITY-VERIFICATION.md) for the
procedure. For a functional rollback, restore reviewed Edge entrypoints first;
the additive claim migration can remain inert. Do not delete user content or
disable existing authorization.

## Initial private GitHub release - historical snapshot, December 12, 2026

The owner authorized a private source release to
https://github.com/justinjayverdelima-sketch/Unfold on main. GitHub CLI verified
that personal account. See RELEASE-REPORT.md for current release checks and
rollback instructions. The build and four local tests passed; 41 fresh isolated
production browser checks passed, including native drag/hover and all eight
folders at desktop/mobile widths. Source and production credential scans are clean;
Git index contents are checked separately before commit. Temporary codec downloads
were removed, with no untested decoder dependency retained. Generated test/browser
artifacts, caches, preview copies and editor state are ignored rather than shipped.
Graphify refreshed using the approved Python module (288 nodes, 448 edges).

At that time, this source release did not resolve the documented image-decoding,
CAPTCHA replay, interactive authentication and session replay gates. No Vercel
deployment was attempted because phone verification was blocked. The scoped MCP
authentication and several listed test gates were resolved later; see the current
readiness assessment at the top of this report. Existing content and all other
projects were untouched.


Historical checkpoint: December 12, 2026 (Asia/Manila). Authorized project only:
`wyymhlrjmugyvgbxqbkd`.

**Decision at that checkpoint: NOT READY FOR DEPLOYMENT.** Local release preparation
was implemented, but the live security gates listed below were then unresolved.
The current decision is at the top of this report. Nothing was committed, pushed,
released, upgraded, or deployed. No remote migration or Edge Function was changed.
No MEMOIR or STILL resources were accessed. Existing user content was not edited.

## Historical resumed audit checkpoint — December 12, 2026

The scoped MCP authentication blocker is resolved. Fresh identity returned exactly
`https://wyymhlrjmugyvgbxqbkd.supabase.co`; `SELECT 1` returned 1. All remote work
in this resumption was read-only, apart from transaction-local synthetic claim/role
settings that were rolled back. No database records, settings, secrets, Storage
objects, or Edge deployments were changed. MEMOIR and STILL were not accessed.

| Fresh check | Result |
|---|---|
| Hosted RLS and policies | All six public CMS tables and two private tables have RLS; publication/parent checks and trusted admin predicates retained; no public views |
| Database permissions | No client grants on private tables; no client TRUNCATE/REFERENCES/TRIGGER grants; media clients have SELECT only; contact insertion and rate-limit RPC remain service-only |
| Administrator authorization | Exactly one active allowlist entry; previously approved UUID still joins a confirmed, non-anonymous, non-deleted, non-banned Auth user; authorization uses server session, expiry and eight-hour bound, not user metadata |
| Additional hosted session checks | Three assertions passed: expired claims, fabricated server session with future expiry, and anonymous claims for the allowlisted UUID are denied; synthetic claims only, not real token replay/rotation evidence |
| RLS automation | `ensure_rls` remains enabled; helper EXECUTE remains denied to anon/authenticated and its ACL has no PUBLIC grant; earlier rolled-back functional table probe was not repeated |
| Private Storage | `unfold-media` remains private, WebP-only, 2,097,152-byte limit; sole Storage policy is authenticated trusted-admin SELECT; no direct client write policy |
| Edge Functions | All three ACTIVE at version 4; all seven retrieved entry/shared file instances match local source after newline normalization; Auth/admin checks, body bounds, publication recheck and server-only secret lookup retained |
| Advisors | Fresh Security response has only accepted leaked-password warning and two intentional private-table INFO notices; Health response has no lints; scoped tools do not establish control-plane ACTIVE_HEALTHY |
| Final production output | Existing 34-file dist allowlist and every source/output SHA-256 match passed; 404,753 raw / 153,514 individually gzipped bytes; reviewed existing desktop/mobile/menu captures and CSP/browser evidence |
| Credential exposure | Fresh bounded scan: 125 text files, zero matches, including bundled SDK and dist; no privileged key values retrieved; unavailable Git history remains unverified |

Evidence: `.checks/resumed-hosted-security.json`,
`.checks/resumed-hosted-policies.json`, `.checks/remote-edge-review.json`,
`.checks/resumed-audit-summary.json`, and `.checks/release-audit.json`.
Reproducible new SQL: `tests/live-session-boundary.sql` (read-only, rolled back).
An initial catalog query referenced nonexistent `admin_users.active`; it failed
without changes and was corrected to `disabled_at is null`.

To conserve usage, the documented 39 local database assertions, 92 mocked CMS
checks, 17 + six anonymous HTTP checks, 28 preview checks, dependency advisory
audit and production browser/performance suite were not repeated. The production
allowlist/hash test was rerun to establish that the prior output and captures
still correspond to current source. No rebuild or website changes were needed.

Graphify was refreshed using the approved Python module and `update .`: local AST
rebuild completed with no code-graph topology changes, so existing graph outputs
were left untouched. SQL parser support is still unavailable; SQL was reviewed
and the new assertions executed directly. No semantic extraction or external LLM
API was used.

**Historical decision at this checkpoint: NOT READY FOR DEPLOYMENT.**
Authentication recovery closed the management-inspection gate, not the following
gates that were unresolved at that time. The current status above supersedes this
list:

- The deployed upload validator still checks WebP structure without fully decoding
  pixels. Trusted decode/re-encode and authenticated malformed/oversize upload
  testing remain required for the stronger guarantee. No upload exploit is claimed.
- Contact still has no atomic consumed-token claim. Valid-token sequential and
  concurrent replay tests remain unperformed; rate limiting alone is not proof of
  strict single-use CAPTCHA enforcement.
- Real disposable non-admin login, valid-CAPTCHA bad-password/throttle tests,
  timed expiry, refresh rotation/reuse and captured-token replay require an
  interactive Auth session and suitable test account. No passwords/tokens were
  requested or retrieved. Synthetic assertions do not close those gates.
- Hosted project/memory reordering and hostile uploads remain untested with real
  Auth. Historical positive publication, profile portrait replacement/removal,
  contact/inbox and logout tests remain valid historical evidence.
- Actual production HTTPS origin, Auth redirects, CORS/Turnstile host restrictions,
  deployed headers and full Git history/index review remain outstanding.

No commit, push, deployment, paid upgrade, credential rotation, or new waiver.
Any upload/CAPTCHA remote remediation must be reviewed and approved before application.

## Historical baseline and structure — before the current Git repository

This earlier baseline predates the current Git repository. The workspace was
separated into `chapters-globe/`, `tools/`, `tests/`, `supabase/`, generated graphs,
and local test/preview artifacts. At that time, `git status` reported no repository,
so history, staging, tracked-file cleanup, and prior credential exposure could not
be verified. The current report above records the later repository and history
scan; do not infer anything beyond those bounded checks.

Before cleanup the website root contained 44 files, 427,558 bytes (161,562 bytes
when files are individually gzipped). Its README and provider helper files could
be served by the old development server. No production build/Vercel policy existed.

Source folders and user-created content remain in place. The new allowlisted `dist/` output
contains only the website, admin interface, public config, required assets, SDK,
and font license. Internal documentation, environment files, SQL, tests, source
maps, graph outputs, build metadata, and editor configuration are excluded.
Seven unused SVGs (`case`, `code`, `compass`, `flag`, `person`, `robot`, `sprout`)
are omitted from delivery after reference/consumer checks. During this review,
Copilot independently removed those seven obsolete source illustrations and added
`tests/browser-cleanup.mjs`; the user confirmed their origin. Those changes were
preserved. Cleanup helpers validate resolved disposable paths under `.checks/`
before recursive deletion; sanitized policy evidence is saved outside the temporary
cluster before cleanup. No source file was relocated by this pass.

## Changes prepared

| Files | Purpose |
|---|---|
| `tools/public-files.mjs`, `tools/build.mjs` | Explicit public allowlist, symlink rejection, bounded owned-output rebuild, JS/CSS minification, sanitized size manifest outside HTTP root |
| `tools/security-headers.mjs`, `vercel.json` | Matching CSP, frame protection, MIME protection, referrer/permissions policies, production HSTS, cache behavior, static admin redirects |
| `tools/serve.mjs` | Serve only allowlisted source/production files; production defaults to localhost:5502 |
| `.gitignore`, `.vercelignore` | Exclude generated output, local credentials/artifacts and internal deployment-upload material |
| `package.json`, `package-lock.json` | Build/check commands; remove unused Supabase CLI dependency without executing it; retain pinned SDK and esbuild |
| `chapters-globe/script.js` | Separate crowded projected folders, preserve sphere projection/depth/scale, retain offsets for restrained return motion |
| `chapters-globe/style.css` | Improve exploration/depth-label readability and clip transient page overflow while preserving the grid and artwork |
| `chapters-globe/index.html` | Native, visually unstyled A trigger for reliable synthesized mobile activation and existing keyboard behavior |
| `tools/preview.mjs`, preview tests | Strip either trigger markup safely; verify the eighth destination in public-only preview |
| `tools/audit-release.mjs`, production/live/browser/server/policy tests | Sanitized inventory and regression/security coverage |
| README files and `supabase/VERIFICATION.md` | Current structure, release gates, commands, and separation of live versus fixture evidence |

The native A glyph retains computed font, size, weight, spacing, color and parent
height. Native button text-run shaping changes total label width by 0.4px; the
browser check bounds this to less than 0.5px. No visible button chrome, tooltip,
underline or hover highlight was added. The three-click/1.5-second rule is intact.

The source Impeccable scan reports no current deterministic findings with the
existing approved exceptions retained; no new suppression was added. Desktop and
mobile renders were inspected. The scoped technical audit rates accessibility
3/4, performance 3/4, theming 3/4, responsive behavior 3/4 and implementation
integrity 4/4 (16/20). This is not a WCAG conformance certification. The approved
cream/grid/sketch/pastel choices remain intentional. Real-device assistive
technology, touch and animation measurements remain unverified.

A stricter browser check exposed mobile layout-viewport expansion from transient
horizontal transforms. Root horizontal clipping resolved it. Fresh mobile
navigation is tested against nominal CSS width and unit page scale, rather than
only screenshot dimensions or `scrollWidth <= innerWidth`.

## Security review and limitations

### Credentials and delivery boundary

The sanitized local scan found no matching privileged credentials in available
source, text artifacts, documentation, configuration, bundled SDK or production
output. Matching values are never emitted. Public project configuration is allowed;
privileged operations still reside in Supabase Edge Functions. No credential was
retrieved or rotated. This is a bounded pattern/code review, not proof about
unavailable Git history, arbitrary binary files, third-party systems, or prior
browser sessions. The final scan counts are in `.checks/release-audit.json`.

The build uses the existing locally bundled SDK; it does not fetch browser code
from a CDN or interpolate server environment variables into the client. Dependencies
are pinned and the lockfile is retained. npm's advisory audit returned zero known
vulnerabilities. Unused CLI packages were removed from the manifest/lockfile; ignored
local node_modules was not purged. A clean future `npm ci` installs the new lockfile.

CSP allows scripts only from self and Cloudflare challenges, exact UNFOLD API/image
origins, local fonts, and the existing blob/data image previews. It blocks plugins,
foreign base URLs, framing and foreign form actions. Inline styles remain necessary
for the existing animation/style API; inline scripts and eval are not allowed.
Admin/config documents use no-store; unhashed public assets use one-hour caching
with revalidation, not immutable caching. Real HTTPS/Vercel header behavior still
requires post-approval hosted verification. Vercel does not use `_headers` files;
the policy is in [vercel.json](vercel.json), following its
[official configuration documentation](https://vercel.com/docs/project-configuration/vercel-json).

### Supabase, sessions, uploads and contact

Local SQL/code review retains RLS on exposed tables, private Storage, trusted
`private.admin_users` authorization, live session lookup, fixed empty search paths
on SECURITY DEFINER functions, restricted RPC grants and no metadata-based admin
escalation. Public rendering uses textContent/escaped templates and HTTPS-only
external links. Queries use structured client calls; no dynamic user SQL is built.
Bearer sessions in sessionStorage are not automatically sent cookies; classic
cross-site form CSRF does not grant admin access. CORS remains an explicit origin
check, separate from authorization.

The approved EXECUTE revoke for `public.rls_auto_enable()` was preserved untouched.
Hosted grant/event-trigger/advisor inspection was blocked on December 11 by
scoped MCP authentication. This blocker is resolved by the December 12 checkpoint
above. No old connector or CLI fallback was used.
Public HTTP services on the exact authorized hostname respond, but that does not
independently establish management-plane ACTIVE_HEALTHY status.

Fresh advisor results retain the accepted Free-plan leaked-password-protection
warning and intentional no-policy notices on private admin/rate-limit tables.
No new waiver or suppression was added; no control was disabled or plan upgraded.

Ordinary Supabase access JWTs may remain cryptographically valid until expiry.
UNFOLD's sensitive RLS authorization additionally checks server session existence,
expiry, the trusted allowlist and an eight-hour bound. Local SQL tests prove these
conditions in fixtures; actual hosted expiry/rotation/replay still needs testing.
Do not promise universal immediate JWT invalidation. See
[Supabase session guidance](https://supabase.com/docs/guides/auth/sessions).

**Open upload gate:** existing trusted uploads check Auth/admin/draft ownership,
bounded request size, MIME type, RIFF/VP8 content signatures, dimensions, metadata,
animation and trailing bytes; client canvas re-encodes opaque WebP. The server
validator is structural, not a full codec decoder or malware scanner. Its current
unit fixture deliberately accepts a minimal header-only frame. Complete trusted
decode/re-encode validation and hosted malformed/oversized-file tests are required
before claiming the stronger upload guarantee in this brief. Do not treat client
compression as a substitute or claim executable-upload exploitation was demonstrated.

**Open CAPTCHA replay gate:** missing-CAPTCHA Auth rejection passed live. Contact
checks server Siteverify success, hostname/action, honeypot, bounded fields and
IP/email HMAC rate limits. Strict one-time replay prevention remains unproven:
Cloudflare documents [eventually consistent reuse detection](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).
Concurrent redemptions can succeed before propagation. An atomic server-side
used-token claim would require a reviewed database/Edge change and approval before
remote application. No such change was applied or assumed present. Valid-token
replay and hosted Auth rate-limit behavior must be tested explicitly.

## Verification evidence

| Check | Result and evidence |
|---|---|
| Build and four unit/security/server/output tests | Passed; explicit output manifest, internal path denial, admin slash route, policy consistency, source-secret boundary |
| Disposable local PostgreSQL | 39 assertions passed (33 existing + six About Me); local fixtures, not hosted Auth or Storage |
| Production CMS browser | 92 passed with mocked Auth/Data API; generic failed login, non-admin denial, modal/keyboard/touch, drafts, uploads/replacement/deletion, About Me, published content, Memories/lightbox, inbox navigation and logout |
| Real anonymous HTTP | 17 existing + six release checks passed; published reads, admin/inbox/schema/write denial, CAPTCHA required, invalid origins/honeypot denied, private Storage URLs denied |
| Public-only preview | File boundary check passed for 20 files; 28 browser checks passed, including eight routes, no admin/backend/form requests and responsive gallery/navigation |
| Production CSP/rendering | Local browser passed route, font, exception and sampled folder geometry checks; final artifact `.checks/production-browser.json` defines the exact tested widths/sample scope |
| Dependency advisory check | Passed: zero known vulnerabilities from npm; this is not proof against unknown vulnerabilities |
| Credential history/staging | Blocked: no Git repository exists in this workspace |
| Hosted advisors/grants/event trigger/admin allowlist | Fresh inspection passed December 12; see resumed checkpoint; earlier functional trigger test retained |
| Real disposable non-admin, valid CAPTCHA/login, replay/expiry/rotation, Auth rate limit and hostile upload | Pending; prior positive profile/upload/publication/contact tests are historical evidence, not rerun claims |
| Hosted production HTTPS/CSP/Turnstile/Auth/CORS and real-device FPS | Pending actual approved hostname and authorized deployment/testing |

The four 400/401 responses in the passing CMS fixture are expected invalid-password
and revoked-session cases. Initial mobile-trigger, test-fixture, and geometry
failures prompted the recorded fixes; they are not silently counted as passes.
The first native browser/PostgreSQL runs failed inside the restricted filesystem
runtime; approved normal-host fixture runs succeeded without disabling any Windows
or browser security control. No live content cleanup was needed in this pass:
positive writes occurred only in disposable/mocked fixtures. Negative live writes
returned denial; the contact honeypot request was rejected before storage.

## Performance evidence

Initial website-root delivery surface: 44 files / 427,558 bytes; individually gzip
161,562 bytes. Final production manifest: 34 files / 404,753 bytes; individually
gzip 153,514 bytes. This is a 5.3% raw/5.0% gzip reduction including exclusions;
not a claim about a real Vercel compressed response. No image quality was reduced.
Assets are already small SVG/font files and an existing minified SDK. Original
licensed font subsets remain in source. The seven obsolete SVG source removals
were confirmed as concurrent Copilot cleanup, not personal media deletion.

The initial isolated desktop cold-cache sample loaded 17 requests / 328,283 resource
bytes with median rAF interval 16.7ms, p95 16.9ms. Production samples retain 17 requests
and approximately 321 KB of resource bodies; median rAF remains about 16.7ms.
The final exact measurements and methodology are in `.checks/production-browser.json`;
the initial sample is `.checks/production-browser-initial.json`.
Load-event timing varied substantially across runs (roughly 75-354ms), so no stable
percentage latency improvement is claimed. These are localhost headless samples,
not physical-device, field, CPU-throttled or deployed-CDN benchmarks. The backend
bootstrap still waits for published data (up to its six-second timeout); no broad
loading architecture rewrite was made during this security preparation.

## Production configuration and approval checkpoint

1. Scoped identity, health-advisor, grant, RLS, view, function, private-bucket and
   current security-advisor inspection completed December 12; preserve evidence
   above. Event-trigger configuration remains correct; the documented earlier
   functional probe was not repeated. Reinspect only after relevant changes.
2. Resolve the upload/replay gates with concrete reviewed changes. Obtain approval
   before a new remote migration or credential rotation. Run real admin and
   disposable non-admin tests, valid/invalid/reused CAPTCHA, Auth rate limits,
   expiry/refresh/logout/revocation, hostile uploads and contact delivery/inbox.
   Preserve real records; label and clean up only new temporary verification data.
3. Select the actual production HTTPS origin; no domain has been invented here.
   In this project's Auth URL Configuration set Site URL to `<PRODUCTION_ORIGIN>`
   and allow exactly `<PRODUCTION_ORIGIN>/admin/`. No wildcard redirects. Keep
   registration/anonymous sign-ins disabled, minimum password 12, refresh rotation
   enabled and the reviewed rate/JWT settings. Confirm actual dashboard units and
   observed enforcement using [Supabase's rate-limit guidance](https://supabase.com/docs/guides/auth/rate-limits).
4. Set Edge `ALLOWED_ORIGINS` to the exact approved origin(s), without paths or
   wildcards. Add only the actual hostname in the Turnstile widget. Its secret
   remains in Supabase Auth CAPTCHA and Edge secrets; `RATE_LIMIT_SECRET` stays
   server-only. Retain localhost only while intentionally running local tests.
5. Configure Vercel root as repository root, framework Other, build `npm run build`,
   output `dist`, install `npm ci`. No Supabase privileged secret is needed in
   Vercel or GitHub. Verify public deployment-protection settings manually without
   changing a paid plan or making an unintended preview public. Production HTTPS
   and exact hosted headers must be checked after an explicitly approved deployment.
6. Rerun the credential audit against the actual intended Git repository, its full
   history, index and proposed diff. Review the lockfile, output manifest, CI and
   changed files. Proposed commit message: **Prepare UNFOLD static release and
   harden public delivery**. Do not commit, push or deploy until explicitly approved.

## Cost and rollback

Estimated hosting subscription cost is **$0/month only if** the actual Vercel
Hobby account/use is eligible and both services remain within Free/Hobby usage
limits. Eligibility and account usage could not be verified through this session.
No subscription was changed. Supabase's [current Free plan](https://supabase.com/pricing)
lists 500MB database, 1GB Storage and activity-related pausing; Vercel's
[Hobby plan](https://vercel.com/docs/plans/hobby) has its own eligibility and usage
conditions. Domain registration and optional third-party services are not included.
Monitor real usage before approval; never automatically upgrade on a failed check.

After all gates pass and approval is obtained, preserve a reviewed source revision,
sanitized build manifest and previous deployment identifier. Deploy the reviewed
output, verify HTTPS/public routes and complete real Auth/CAPTCHA/contact checks.
For frontend rollback, promote the prior known-good Vercel deployment or rebuild
the reviewed prior revision after approval. Keep compatible database migrations
and content intact; do not drop tables, reset Supabase or restore over user records.
Any database rollback or destructive cleanup needs a separately reviewed plan and
approval. Revert exact origin/redirect settings only when reverting the actual host.

### Final stable snapshot - December 12, 2026

After the user paused other editors, the remaining test-only changes were reviewed:
48 paced drag reversals, repeated native hovers across all eight folders, and
removal of temporary diagnostic logs. The isolated production suite passed all 41
checks with no runtime exceptions. The source/output allowlist and hash check also
passed. Website source and backend policies were unchanged in this final pass.
Prior build, unit/security and hosted audit evidence is reused. Graphify refreshed
with no topology change. These test changes are included in a normal follow-up
commit on main; the original initial-release commit remains intact. At that
checkpoint public hosting and the then-listed live checks remained pending; the
current hosted evidence and remaining host-specific requirements are summarized
at the top of this report.
## Netlify configuration preparation - December 12, 2026

Netlify replaces Vercel as the intended hosting provider; no hosted site was
created, activated or deployed. netlify.toml builds with npm run build and publishes
only the existing 34-file dist allowlist. The shared CSP/HSTS/security headers,
non-asset no-store, one-hour revalidated asset caching and admin noindex policy are
preserved. Real admin directories use Pretty URLs instead of unsafe slash-only
redirect rules; no SPA catch-all exposes private paths. Internal files remain
outside dist. vercel.json is retained as historical configuration.

Netlify builds fail closed unless UNFOLD_HOSTING_APPROVED=true is explicitly set;
leave it unset until the user explicitly approves a limited verification deploy.
NETLIFY-SETUP.md contains exact Free-plan dashboard settings, activation cautions,
Supabase/Turnstile hostname preparation, eventual hosted checks and rollback.
The owner supplied `unfold-justin.netlify.app` as the intended host. DNS resolves
to Netlify, but HTTPS currently returns 404, so site assignment is unconfirmed.
No remote Netlify, Supabase or Cloudflare setting changed.

The production build remains 34 files / 408,779 bytes. Seven local tests passed,
including both source and production-server private-path denial; Netlify config
and default hosting gate assertions passed. TOML parsed with Python's standard
library. Previous 41 browser checks are reused because website source and output
hashes are unchanged. Actual Netlify CDN headers/Pretty URLs/private-path behavior
remain pending until an approved hosted verification deployment. The later hosted
upload matrix and contact replay/control tests passed; the grandparent refresh-
token reuse rejection is supported by hosted Auth error-code evidence. The overall
refresh-replay verdict remains PENDING for unpersisted session-denial assertions.
Other timed/authentication checks are defense-in-depth, not release blockers for
this single-admin portfolio. See the current readiness section above.
