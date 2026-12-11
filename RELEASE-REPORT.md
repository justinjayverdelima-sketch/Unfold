# Initial UNFOLD GitHub release

Date: December 12, 2026 (Asia/Manila).

Repository: https://github.com/justinjayverdelima-sketch/Unfold
Visibility: private. Primary branch: `main`.
Requested commit message: `feat: initial UNFOLD release`.

GitHub CLI verified account `justinjayverdelima-sketch` (personal User account,
ID 367308399). The older GitHub connector was not used for release operations.
Repository-only Git author uses this account's GitHub noreply email.
The exact commit is available through `git rev-parse HEAD`; push confirmation
requires the local HEAD and GitHub `refs/heads/main` to match.

## Verification

- Production build passed: 34 allowlisted files, 408,779 output bytes.
- Four unit/security/output/server tests passed.
- Forty-one isolated production browser checks passed, including native pointer
  dragging and hover, all eight folder destinations, 360-sample globe rotations,
  no clipping/overlap at 1440/768/390/320 CSS pixels, font loading and CSP.
- No unexpected JavaScript exceptions. Sampled production requestAnimationFrame
  median 16.7 ms, p95 16.8 ms; local headless measurements do not prove device FPS.
- Credential-pattern scan: 131 source/output/evidence text files, zero findings.
- Separate scan of all 89 staged files: zero credential or forbidden-path findings.
- Existing hosted RLS, private Storage, publication and profile verification is
  reused from PRE-DEPLOYMENT-REPORT.md and supabase/VERIFICATION.md.

Recent script/style motion fixes are preserved: pointer capture/release, drag-click
suppression, bounded momentum, hover suspension of auto-rotation, cached geometry,
depth ordering and folder separation. Copilot's confirmed removal of seven unused
illustrations and browser cleanup helper remain included. With no earlier Git
history, changes cannot be independently attributed to Copilot versus OpenCode.
The unused local codec experiment and its temporary archive were removed; no
untested image-decoder dependency is included. Existing user-created content,
website design and backend integration remain unchanged.

Generated dist, testing screenshots, disposable browser profiles, caches, preview
copies, Graphify output, editor/agent runtime settings and real .env/key files
are excluded from Git. Sanitized local evidence remains under ignored .checks/;
existing sharing previews are preserved because they may still be in use.
Only the public website allowlist enters dist; internal files remain excluded.

## Deployment blockers

This private source release is **not approval for public hosting**.
No Vercel deployment was attempted in this release; phone verification is blocked.
The existing reports' unresolved gates remain:

1. Trusted server-side image decoding and authenticated malicious-upload tests.
2. Atomic contact CAPTCHA replay protection and real valid-token replay tests.
3. Interactive disposable non-admin login, valid-CAPTCHA authentication/throttling,
   timed expiry and refresh-token rotation/replay tests.
4. Eventual exact HTTPS hostname configuration for Supabase Site URL/redirects,
   Edge ALLOWED_ORIGINS and Turnstile hostnames; deployed security-header checks.

The latest attempted scoped Supabase MCP identity call returned
`MCP authentication required. Reconnect to continue using this server.`
No remote backend changes, subscription upgrades or other project access occurred.
The accepted Free-plan leaked-password-protection limitation remains documented;
no additional security control was disabled or waiver introduced.

## Rollback

No hosted website or database release occurred, so no remote runtime rollback is
needed. For future Git changes use reviewed revert commits; do not force-push,
rewrite initial history or reset user content. Retain deployment protection until
all critical live checks pass. Never publish an unverified build to work around
Vercel phone verification.

## Verified follow-up

Initial commit: b2ed848b9eae4a6577a3867d978a68235f7430cc.
A concurrent reduced-motion correction and test-harness refinements were reviewed
and verified after the initial push: 41 production browser checks, four local
tests, and current source/output hash checks passed. Reduced motion now clears
retained globe velocity. This correction is delivered as a normal follow-up
commit without rewriting the initial release. Generated browser screenshots were
removed after verification; sanitized JSON evidence remains ignored locally.

### Final stable snapshot - December 12, 2026

After the user paused other editors, the remaining test-only changes were reviewed:
48 paced drag reversals, repeated native hovers across all eight folders, and
removal of temporary diagnostic logs. The isolated production suite passed all 41
checks with no runtime exceptions. The source/output allowlist and hash check also
passed. Website source and backend policies were unchanged in this final pass.
Prior build, unit/security and hosted audit evidence is reused. Graphify refreshed
with no topology change. These test changes are included in a normal follow-up
commit on main; the original initial-release commit remains intact. Public
hosting and all previously documented live security gates remain pending.
## Netlify configuration preparation - December 12, 2026

Netlify replaces Vercel as the intended hosting provider; no hosted site was
created, activated or deployed. netlify.toml builds with npm run build and publishes
only the existing 34-file dist allowlist. The shared CSP/HSTS/security headers,
non-asset no-store, one-hour revalidated asset caching and admin noindex policy are
preserved. Real admin directories use Pretty URLs instead of unsafe slash-only
redirect rules; no SPA catch-all exposes private paths. Internal files remain
outside dist. vercel.json is retained as historical configuration.

Netlify builds fail closed unless UNFOLD_HOSTING_APPROVED=true is explicitly set;
leave it unset until the critical security gates pass and hosting is approved.
NETLIFY-SETUP.md contains exact Free-plan dashboard settings, activation cautions,
Supabase/Turnstile hostname preparation, eventual hosted checks and rollback.
No real production hostname is known or guessed. No remote backend setting changed.

The production build remains 34 files / 408,779 bytes. Seven local tests passed,
including both source and production-server private-path denial; Netlify config
and default hosting gate assertions passed. TOML parsed with Python's standard
library. Previous 41 browser checks are reused because website source and output
hashes are unchanged. Actual Netlify CDN headers/Pretty URLs/private-path behavior
remain pending until approved hosted verification. Image decoding, valid CAPTCHA
replay and interactive authentication/session gates remain unresolved.