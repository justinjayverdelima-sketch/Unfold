# UNFOLD backend verification — updated December 12, 2026

## Current live evidence — December 12, 2026, 10:23 Asia/Manila

The latest manual harness evidence supersedes the older pending lists below:

- The temporary browser UI/generator and local `5501` route are now removed;
  sanitized records are retained. Manual hosted cleanup completed by 02:23 UTC:
  two disposable draft projects, two media rows, two Storage objects, and three
  synthetic contact messages were removed. Follow-up queries returned zero
  matching rows in projects, memories, media, contact messages, Auth users, and
  Storage objects. No matching temporary Auth account existed; three unrelated
  bucket objects were preserved. The harness `cleanup` result remains
  PENDING/not-run, separate from this manual cleanup evidence.
- The owner-supplied intended hostname is `unfold-justin.netlify.app`. DNS
  resolves to Netlify, but HTTPS currently returns 404, so assignment to an active
  Netlify site is unconfirmed. Exact Supabase and Turnstile values are documented
  in `../NETLIFY-SETUP.md`; no remote setting was changed.
- The hosted administrator upload matrix passed: valid WebP accepted; corrupt,
  truncated, oversize, PNG, JPEG and wrong-MIME uploads rejected; anonymous
  mutation denied. The current `admin-media` version fully decodes and re-encodes
  bounded WebP input.
- Contact baseline, sequential/concurrent consumed-token replays and fresh
  control passed with exact inbox counts. Reuse earlier contact-delivery and
  rate-limit evidence; do not repeat it.
- Refresh rotation passed. Hosted Auth logs for 01:49:20Z–01:50:20Z contained one
  `refresh_token_already_used` and no `refresh_token_not_found`, correlated with
  the grandparent replay at 01:50:06.389Z. This confirms the grandparent reuse
  rejection, not the follow-up current-refresh/access-token session-denial
  assertions. Keep the overall `refresh-replay` verdict PENDING.
- The browser parsed the Auth JSON response, but persistence failed because the
  already-running local evidence collector had an older in-memory schema. Its
  failure was swallowed, so the local event was not appended. The current
  `.checks/live-security-summary.json` records the hosted-log correlation
  explicitly. Restart the local harness server before future evidence collection;
  do not rerun this replay just to replace the event.

The remaining real non-admin login, valid-CAPTCHA bad-password/Auth-throttle trial,
wall-clock expiry/session-cap checks, captured-token logout replay, and extra
fresh-token race are defense-in-depth for this single-admin portfolio, not release
blockers. Exact production-origin HTTPS/Auth/CORS/Turnstile/header verification
remains essential after a real hostname is selected and hosting is explicitly
approved. No hosting was enabled. See the current
[PRE-DEPLOYMENT-REPORT.md](../PRE-DEPLOYMENT-REPORT.md) for the readiness decision
and limitations.

## Initial private GitHub release - December 12, 2026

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

At the time, this source release did not resolve the documented image-decoding,
CAPTCHA replay, interactive authentication and session replay gates. No Vercel
deployment was attempted because phone verification was blocked. The scoped MCP
call still required authentication then; later evidence and current status are
summarized at the top of this file. Existing content and all other projects were
untouched.


## Earlier checkpoint: resumed scoped security audit (superseded by current live evidence above)

**Decision at that checkpoint: NOT READY FOR DEPLOYMENT.** Scoped MCP
authentication is now verified; the December 11 authentication blocker below is
historical and resolved. The current release decision and remaining gates are in
`../PRE-DEPLOYMENT-REPORT.md`.

Fresh remote inspection targeted only `wyymhlrjmugyvgbxqbkd`:

- Identity matches the exact project URL; `SELECT 1` succeeds.
- All six exposed CMS tables and both private tables retain RLS. Publication and
  parent policies remain intact. No exposed public view, private client grants,
  client TRUNCATE/REFERENCES/TRIGGER grants, or direct Storage write policy exists.
- The approved administrator is the sole active allowlist entry and remains a
  confirmed, non-anonymous, non-deleted, non-banned Auth user. Trusted session,
  JWT-expiry and eight-hour checks remain in `private.is_admin()`.
- Three new hosted read-only synthetic-claim assertions passed for the approved
  UUID: expired claims, future-expiry claims with a fabricated session, and
  anonymous claims all fail authorization. `tests/live-session-boundary.sql`
  rolls back all local settings. These are not real token replay/rotation tests.
- `ensure_rls` stays enabled. `rls_auto_enable()` EXECUTE remains revoked from
  PUBLIC/anon/authenticated. The previously passed functional probe was not rerun.
- `unfold-media` stays private, WebP-only, bounded to 2,097,152 bytes. Only trusted
  authenticated admins have its SELECT policy.
- All three deployed Edge Functions are ACTIVE at version 4. Seven retrieved
  file instances match local source after CRLF normalization. Server secrets are
  referenced by environment variable only; no secret values were fetched.
- Fresh Security Advisors returns only the accepted Free-plan leaked-password
  warning and two intentional private-table INFO notices. Health Advisors returns
  no lints; control-plane ACTIVE_HEALTHY is not exposed by these tools.
- The existing production output passed exact allowlist and source/output hash
  verification: 34 files, 404,753 bytes. Existing desktop/mobile/menu captures and
  browser results were reviewed. A fresh bounded credential scan of 125 text files
  found zero matches; Git history/index review remains unavailable (no repository).

Evidence: `../.checks/resumed-hosted-security.json`,
`../.checks/resumed-hosted-policies.json`, `../.checks/remote-edge-review.json`,
`../.checks/resumed-audit-summary.json`, and `../.checks/release-audit.json`.
The initial catalog query's nonexistent `active` field was corrected to
`disabled_at is null`; the failed read caused no changes.

Previously documented unit, local PostgreSQL, mocked CMS, anonymous HTTP, preview,
dependency and performance suites were retained without unnecessary repetition.
Historical positive live publication, portrait replacement/removal, contact/inbox
and global logout results below were not relabeled as fresh passes.

Open gates: trusted server image decode/re-encode; authenticated hostile uploads;
strict contact CAPTCHA replay handling and tests; real disposable non-admin login;
valid-CAPTCHA bad-password and Auth throttle tests; timed expiry, refresh rotation/
reuse, captured-token replay and session-cap enforcement with real Auth; hosted
reordering; actual production HTTPS/Auth/CORS/Turnstile/header verification. An
interactive session/test account is needed for the real-session checks. Prior
profile edit/replacement evidence already exists; it need not be repeated merely
because it appears in an older pending list below.

Graphify's approved Python-module `update .` completed code-only with no topology
changes. SQL parsing remains unavailable; the SQL was reviewed/executed directly.
No semantic extraction, package installation or external LLM API was used.

All remote work in this resumption was read-only with rolled-back transaction-local
settings. No content/configuration/Storage/Edge changes, MEMOIR/STILL access,
credential rotation, commit, push or deployment occurred.

Status: backend deployed and frontend configured; **integration is not complete**.
The exact approved EXECUTE-permission remediation was applied and verified.
The user explicitly accepted disabled leaked-password protection as a Free-plan
limitation and authorized resumed live testing without paid upgrades or weakened
controls. Only the authenticated, project-scoped `supabase-unfold` server was
used. MEMOIR and STILL were not accessed or modified.
No Supabase CLI, project creation, paid upgrade, commit, push, or website deployment
was performed.

## Passed live checks

- Target API URL exactly matches `https://wyymhlrjmugyvgbxqbkd.supabase.co`.
  Earlier scoped health checks completed without issues. Display name/account and
  control-plane `ACTIVE_HEALTHY` are not exposed by this scoped server.
- Initial public/private tables, migration history, and function list were empty.
- Reviewed local migration `20261210064509_unfold_private_cms.sql` applied once.
  Remote history: `20261210151430_unfold_private_cms`.
- `admin-media`, `public-media`, and `contact` deployed at version 1 and verified
  ACTIVE. Gateway JWT checking is disabled as reviewed: `admin-media` performs
  Auth `getUser` plus trusted administrator RPC validation; the other endpoints
  are designed for public requests with publication/CAPTCHA checks.
- All six exposed CMS tables and both private tables have RLS enabled. No
  application `SECURITY DEFINER` RPC was created in the public schema.
- `unfold-media` bucket is private, WebP-only, with a 2,097,152-byte limit. Its only
  object SELECT policy requires an authenticated, allowlisted administrator.
  Browser clients have no upload/object-delete or media-metadata-write policy.
- **18 assertions against real deployed RLS passed**, using synthetic SQL roles
  and JWT claims in a rolled-back transaction. Covered published/draft project,
  memory and media visibility, unpublished-parent restrictions, private allowlist
  and inbox denial, anonymous/non-admin insert denial, non-admin update/delete,
  metadata-forged administrator denial, reorder denial, direct media writes,
  and absence of anonymous TRUNCATE privileges.
- A separate read confirmed zero test project/memory/media rows remained after
  rollback. No Auth users, sessions, or real stored files were created by these
  tests. This is database-policy evidence, **not a real Auth login test**.
- Initial administrator allowlist and Auth user table were empty. The user later
  selected UUID `ee4a44d3-a0ee-44dd-b67f-5c7ab4046d14`. A live check confirmed this
  Auth user exists, is email-confirmed, non-anonymous, not deleted, and not banned.
  Only that explicitly selected account was added to `private.admin_users` and
  its active authorization was verified. No password or session token was read.
- Hosted `/auth/v1/settings` returned 200 and confirmed public registration is
  disabled and email authentication is enabled. Anonymous-sign-in configuration
  is not exposed by the fields checked and remains a dashboard verification item.
- A real password-token request with a fabricated nonexistent identity, random
  throwaway password, and no CAPTCHA token was rejected with HTTP 400 and
  `captcha_failed`. This confirms missing-token CAPTCHA enforcement, not valid
  widget acceptance, hostname matching, or successful administrator login.
- Main frontend `chapters-globe/config.js` now uses only this project URL,
  reference, and active modern publishable key. No secret or service-role key was
  retrieved or written to frontend files. The isolated public preview is unchanged.

## Current remediation verification

- Applied only the approved `begin; revoke execute on function
  public.rls_auto_enable() from public, anon, authenticated; commit;` SQL.
  Remote migration: `20261210154556_restrict_rls_auto_enable_execute`;
  its exact SQL is recorded in the matching local migration file.
- Live privilege checks: PUBLIC EXECUTE absent; anon EXECUTE false;
  authenticated EXECUTE false. Both former EXECUTE advisor warnings are absent
  from the new advisor result.
- The helper remains SECURITY DEFINER, owned by postgres, with
  `search_path=pg_catalog`. The `ensure_rls` event trigger remains enabled (`O`).
  Functional verification now also passed: a new public test table automatically
  received RLS. The transaction was rolled back and absence of the probe confirmed.
- The selected administrator remains actively allowlisted and joined to an
  existing, non-anonymous, non-deleted Auth user. This verifies authorization
  records, not a successful login or session-based administrator RPC.

## Accepted Free-plan limitation

Security Advisors still reports `auth_leaked_password_protection`: leaked-password
protection is disabled. The user explicitly accepted **this limitation only** for
continued live testing on Free. No suppression, paid upgrade, or Auth security
control change was made. Supabase documents this feature as Pro and above:
https://supabase.com/docs/guides/auth/password-security

The fresh advisor check returned no additional warnings. The two EXECUTE warnings
remain cleared. No credential exposure was observed or demonstrated.

## Current resumed live-test results

- **18 deployed database RLS assertions passed again** after remediation; synthetic
  anonymous/non-admin claims, including forged metadata, were denied as expected.
  These are not real non-admin Auth sessions. Fixtures rolled back; a separate
  query confirmed zero fixture project/memory/media rows remain.
- **17 live HTTP assertions passed, zero failed** in `tests/live-http.mjs`.
  Evidence: `.checks/live-http-results.json`. Verified published chapters, empty
  public entry sets at that time, private inbox/schema/admin-RPC denial, denied anonymous
  insertion, public-media missing-ID denial/no-store, invalid/unauthenticated Edge
  requests denied, configured local CORS, and public registration disabled.
- An initial sandbox network attempt failed before any response; the approved
  network-enabled retry completed successfully. This was not a Supabase failure.
- Private Storage was rechecked: non-public, WebP-only, maximum 2,097,152 bytes.
  Administrator authorization remains active; both revoked helper EXECUTE grants
  remain false.
- Full local website is running at `http://localhost:5501`; public-only preview
  port 5500 was not changed. In real Chrome, triple-clicking the first A opened
  the private login modal; Escape closed it; reopening succeeded. The login modal
  was left open for the user to enter credentials and complete Turnstile.
- Three local automated unit/security/server-boundary tests passed again.

### Real administrator and public-browser tests, December 11

- The user completed real administrator sign-in and reported the dashboard opened.
  The agent observed the protected dashboard and performed authenticated CMS
  operations through its UI. Hosted Auth previously rejected a missing CAPTCHA;
  this successful flow is positive Auth/CAPTCHA evidence, without reading tokens.
- Created `[TEST] UNFOLD live verification` as a draft through the dashboard.
  Database read confirmed draft status; separate anonymous HTTP returned no row.
- Uploaded a disposable 320x240 PNG checker pattern, not a personal photo.
  Browser conversion produced an 826-byte WebP; database and private Storage
  object existence were verified. Authenticated editor and preview rendered it.
- Anonymous draft media delivery returned 404. Known-object raw private download,
  public-bucket URL bypass, and signed-URL creation returned HTTP 400 (denied).
- Published the test project through the dashboard: anonymous Data API returned
  the published row, public-media returned 200/image/webp/826 bytes with no-store.
  Saving it back to draft hid both entry and image immediately (empty result/404).
- Created and published `[TEST] Disposable memory` with its own uploaded photo.
  The public Memories gallery rendered the photo, title, description/reflection;
  clicking it opened the lightbox, and Escape closed it. Repeated visual cards
  belong to the existing infinite-scroll loop, not duplicate database entries.
- Public contact Turnstile visibly reached Success automatically. Submitted a
  disposable `.invalid` test identity; UI reported the message was sent. The
  administrator inbox displayed it. Mark read and Mark archived updated status;
  deleting the disposable message succeeded.
- A bounded invalid-token contact test returned 400 four times, then 429 on the
  fifth request: invalid CAPTCHA rejection and contact rate limiting passed.
  These results do not prove the separate Auth sign-in rate-limit setting.
- Deleted only the two agent-created test entries via CMS UI, including images.
  A trusted read confirmed zero matching projects, memories, media records,
  Storage objects, and test messages remained. Both deleted media IDs return 404.
  The existing user-created entry named `sample` was left untouched.
- Authenticated dashboard reload restored access. Global logout redirected to
  `/admin/login/`; administrator server-session count fell from 2 to 0. Opening
  `/admin/` afterward redirected back to private access. Actual captured-token
  replay and timed expiry were not tested; no tokens were read or retained.
- Final security advisor recheck still reports only the accepted Free-plan
  warning plus the two intentional private-table informational notices.
- The user confirmed minimum password length 12, anonymous sign-ins OFF, and
  configured Auth rate limits. These are user-confirmed dashboard settings, not
  independently readable through the scoped connector. Strong unique password
  remains a user responsibility; the password was never requested or inspected.

Two informational notices also report RLS without policies on
`private.admin_users` and `private.contact_rate_limits`. This is deliberate:
clients have no table grants/policies; narrowly scoped trusted functions access
these tables. They are not exposed through the Data API.

## Pending checks at this earlier checkpoint (superseded by current evidence above)

Follow [LIVE-SETUP.md](LIVE-SETUP.md) for exact project links and steps. The scoped
MCP server cannot manage or independently read hosted Auth settings, create Auth
users, or inspect Edge secret values. Valid contact delivery and rate limiting
now exercise the necessary server settings without retrieving secrets.

- Real disposable non-admin login is requested and pending browser completion.
  Synthetic non-admin RLS checks have passed; these are distinct tests.
- Actual timed JWT expiry, refresh-token rotation/reuse, eight-hour session cap,
  and captured-token replay remain untested. Global logout/server-session removal
  and subsequent protected-navigation denial passed.
- Deliberate bad-password login with a valid CAPTCHA and empirical Auth sign-in
  rate limiting remain untested; missing-CAPTCHA Auth rejection passed earlier.
- Hosted malformed/oversize upload rejection, replacement, reordering, and
  About/Contact profile edits have not been exercised against real Auth. Local
  mocked tests cover these paths but are not live evidence.
- Mobile authenticated flows have not been repeated live. The existing local
  browser fixture checks remain the responsive evidence; no design was changed.
- Exact JWT expiry/rotation configuration and production HTTPS/redirect/CSP
  verification remain release checks. No website deployment was performed.

## Local evidence

Three automated unit/security/server-boundary tests passed after configuration.
Earlier evidence: 33 local PostgreSQL fixture assertions, 69 mocked CMS browser
checks, and 27 public-preview browser checks passed. Those are not live Supabase
Auth/Storage/CAPTCHA results. The CMS browser harness now always substitutes a
synthetic or blank config so fixture tests cannot contact the real project.

Graphify was refreshed code-only after the implementation/report update. Missing
SQL parser support remains an indexing limitation; SQL was reviewed directly.
The constrained WebP validator checks container/dimensions, not a full decoder or
antivirus scan. Hosted malformed-upload verification remains pending.


## About Me feature verification: December 11, 2026

Implemented the eighth, sage-colored globe destination `#about-me` and its
**Behind the Pages** page without replacing the globe renderer, background,
Memories, contact, or chapter interactions. The original spherical distribution
now receives eight folders; route counts are dynamic. Existing seven IDs remain
stable. `#about` is now an alias for the new About Me page.

### Reviewed database change

Only `supabase-unfold` targeted `wyymhlrjmugyvgbxqbkd`. Reviewed additive SQL is in
`review/about_me_profile.sql`; remote/local migration version is
`20261210161544_about_me_profile_fields`. Five non-null, bounded text columns were
added to the existing singleton profile. Name, introduction, contact content,
RLS policies, grants, private bucket, administrator authorization, and upload
validation were retained. Existing Edge Functions already support profile media;
none was redeployed for this feature.

### Passed live checks

- All seven text fields were saved through the real authenticated dashboard as
  temporary, clearly labeled test content. Trusted reads confirmed draft status
  and each new field. Anonymous HTTP could not read draft profile text or portrait.
- Uploaded a disposable PNG test pattern as a portrait. Existing browser image
  compression produced an 826-byte WebP in private Storage. Saved draft and CMS
  preview displayed it.
- Published through the dashboard. A fresh public browser rendered name,
  introduction, background, interests, skills, ambitions, closing message, and
  portrait. Separate anonymous HTTP confirmed published fields and image access.
- Replaced and republished the portrait through the dashboard. The new media ID
  was publicly delivered; the previous object was deleted and its ID returned 404.
- Removed the portrait through the dashboard, which returned the shared profile
  to draft. Cleared only the test fields and saved the original blank draft again.
  Trusted verification confirmed the original state, zero profile media records,
  zero test portrait objects, and the existing user-created project preserved.
  The public page was refreshed and showed the intended placeholders.
- Six new deployed profile-policy assertions passed in a rolled-back transaction:
  anonymous draft denial, published field reads, non-admin edit denial,
  non-admin draft denial, and two database length constraints.
- The existing 18 deployed RLS assertions passed again, also rolled back.
- The 17 anonymous HTTP assertions passed again after migration and cleanup.
- Security Advisors returned no new findings: only the previously accepted
  Free-plan leaked-password warning and the two intentional private-table notices.

### Browser and implementation checks

All eight globe destinations opened in the isolated browser suite. About Me fit
1440, 1024, 768, 390, and 320 px widths; desktop/mobile screenshots were inspected.
The return-to-globe link and reduced-motion behavior passed. Three unit/security/
server-boundary tests passed. The expanded browser suite additionally exercises
all About Me fields, safe text rendering, portrait replacement/removal, private
preview, and the published portrait. The final full browser suite passed **91 checks**. Its four logged 400/401
responses were deliberate bad-password/revoked-session fixtures; no unexpected
JavaScript exceptions or asset-loading failures were reported. Earlier failed
attempts exposed fixed-delay and duplicate-variable problems in the test harness;
observable-state waits and a controlled pending-Auth fixture corrected them.

After the final copy correction, a focused 19-check browser run passed and
recaptured all five responsive widths. Browser platform-font inspection confirmed
Bodoni was actually loaded for the About Me heading. Scoped feature intent and
editable-content requirements are recorded in `.impeccable/surfaces/about-me.md`.
The final Python-module, code-only Graphify refresh completed with 203 nodes,
315 edges, and nine communities. SQL parser support remains unavailable; the
migration and policy assertions were reviewed and executed directly.
The independent finish review cleared both requested fixes: corrected heading
copy in the fresh captures and persisted scoped intent. Motion was reviewed
through code and browser behavior checks; still captures alone do not prove
animation smoothness on every device.

Profile and Contact intentionally share publication state and existing RLS parent
checks; the admin form discloses this. No personal facts or real portrait were
invented. No passwords, tokens, privileged keys, or server secrets were retrieved.
No MEMOIR/STILL access, paid upgrade, commit, push, or website deployment occurred.

## Historical pre-deployment review: December 11, 2026 (superseded)

**Historical status; superseded by the current evidence at the top of this file.**
The workspace-root `PRE-DEPLOYMENT-REPORT.md` is the current release decision.
Earlier positive administrator/profile/contact tests remain historical evidence,
not a claim that they were repeated in that cleanup pass.

Current checks passed: four local unit/security/output/server tests; 39 disposable
local PostgreSQL assertions (base CMS plus About Me); 92 isolated production CMS
browser assertions with mocked Auth/Data API; 17 existing and six additional live
anonymous HTTP checks. Public registration remains disabled, missing-CAPTCHA
password login is rejected, unapproved Edge origins and the contact honeypot are
rejected, and published files cannot bypass the private bucket through direct
Storage URLs. No live positive content mutations were made in this pass.

The public-only preview boundary loaded 20 safe files and passed 28 browser checks.
The production browser artifact records actual CSS viewport widths, font loading,
CSP behavior, native route clicks and full sampled folder rotations. The final
Python-module Graphify refresh is recorded separately in the release report.

The `supabase-unfold` MCP identity request failed OAuth refresh, then still required
authentication after the user's reconnect. No old connector or CLI fallback was
used. Fresh hosted advisor/grant/event-trigger/admin-allowlist checks are blocked.
The accepted Free-plan leaked-password warning is retained only as historical
advisor evidence until a fresh check is possible. Public HTTP reachability does
not establish current management-plane health or subscription usage.

At this historical checkpoint, real non-admin login, valid CAPTCHA replay, timed
expiry/refresh rotation/reuse, Auth sign-in throttling, and hostile uploads were
listed as release gates. Later evidence and the current essential/optional
classification are recorded at the top of this file and in the current
pre-deployment report. At this checkpoint, the structural WebP validator did not
fully decode image pixels and the single-use contact claim had not yet been
implemented. No new remote SQL or Edge change was applied in that earlier pass.
Existing RLS, private Storage and the approved `rls_auto_enable()` EXECUTE revoke
remain untouched.

No Git repository exists here, so full history/index credential review is blocked.
The local sanitized secret-pattern scan and npm advisory check found no matches
or known vulnerabilities respectively. No credentials were printed, rotated or
copied into production output. HTTPS/real-domain Auth, CORS, Turnstile and Vercel
headers still require explicit configuration and approved hosted verification.

### Earlier stable snapshot - December 12, 2026

After the user paused other editors, the remaining test-only changes were reviewed:
48 paced drag reversals, repeated native hovers across all eight folders, and
removal of temporary diagnostic logs. The isolated production suite passed all 41
checks with no runtime exceptions. The source/output allowlist and hash check also
passed. Website source and backend policies were unchanged in this final pass.
Prior build, unit/security and hosted audit evidence is reused. Graphify refreshed
with no topology change. These test changes are included in a normal follow-up
commit on main; the original initial-release commit remains intact. The
hosted upload/contact/reuse evidence and current production-host blockers are
summarized at the top of this file and in the current pre-deployment report.
## Netlify configuration preparation - December 12, 2026

Netlify replaces Vercel as the intended hosting provider; no hosted site was
created, activated or deployed. netlify.toml builds with npm run build and publishes
only the existing 34-file dist allowlist. The shared CSP/HSTS/security headers,
non-asset no-store, one-hour revalidated asset caching and admin noindex policy are
preserved. Real admin directories use Pretty URLs instead of unsafe slash-only
redirect rules; no SPA catch-all exposes private paths. Internal files remain
outside dist. vercel.json is retained as historical configuration.

Netlify builds fail closed unless UNFOLD_HOSTING_APPROVED=true is explicitly set;
leave it unset until the owner-intended hostname is assigned, exact origin
settings are configured, and the user explicitly approves a limited verification
deploy. Manual disposable-data cleanup is complete; its harness test result is
still PENDING/not-run.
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
remain pending until an approved real hostname exists. The later hosted upload
matrix and contact replay/control tests passed; the grandparent refresh-token
reuse rejection is corroborated by the hosted Auth error code, while the
overall replay verdict remains PENDING for unpersisted session-denial assertions.
Other timed/authentication checks are defense-in-depth, not release blockers for
this single-admin portfolio. See the current readiness section above.
