# Live security verification record

## Current status — December 12, 2026, 10:23 Asia/Manila

The temporary browser harness, generator, and local `5501` server route have been
removed; the old server process was stopped. Sanitized events and the evidence
reporting tools are retained. No completed security test was repeated.

Manual hosted cleanup was completed through the authenticated Supabase dashboard
by 2026-12-12 02:23 UTC: two disposable draft projects, their two media rows, two
Storage objects, and three synthetic contact messages were removed. Verification
queries returned zero matching rows in projects, memories, media, contact
messages, Auth users, and Storage objects. No matching temporary Auth account was
present; the three unrelated remaining bucket objects were left untouched. This
manual cleanup is separate from the harness `cleanup` check, which remains
**PENDING/not-run**, not a test pass.

The owner-supplied intended hostname is `unfold-justin.netlify.app`. DNS resolves
to Netlify, but HTTPS currently returns 404, so assignment to an active Netlify
site is unconfirmed. The exact Supabase and Turnstile values are documented in
[NETLIFY-SETUP.md](NETLIFY-SETUP.md); no remote setting was changed.

The hosted upload matrix and contact valid/replay/fresh-control checks passed.
Hosted Auth logs corroborate `refresh_token_already_used` for the grandparent
refresh token, but the overall refresh-replay result remains **PENDING** because
current-refresh and protected-access denial statuses were not persisted. Preserve
that uncertainty; do not replay tokens or repeat completed suites.

The procedures below are reference material, not a request to repeat completed
checks. Only the exact production-host smoke check remains essential after the
canonical hostname is configured and a limited deployment is explicitly approved.
Optional Auth/expiry/reorder/performance checks remain defense-in-depth.

## Reference procedure: WebP decoder

1. Sign in as the approved administrator and open the CMS image editor.
2. Upload a normal image to a draft. Confirm it saves, previews, and remains WebP.
3. Try a truncated/corrupt WebP, an image over 2 MiB, and a non-WebP file.
   Confirm each is rejected and no Storage object or media row is created.
4. Confirm an unauthenticated request to `admin-media` remains denied.

## Reference procedure: CAPTCHA single-use behavior

1. Submit the contact form once with a newly completed valid Turnstile challenge;
   confirm one inbox message arrives.
2. Replay the same token sequentially and in two near-simultaneous submissions.
   Confirm no additional message is stored. Complete a fresh challenge for any
   further submission. Do not log or save token values.

## Reference procedure: Auth boundaries

1. Sign in with a disposable non-admin account; confirm CMS data and mutations
   remain unavailable, then sign out.
2. With the approved administrator, verify valid-CAPTCHA wrong-password handling
   and Auth throttling without repeated guesses; stop at the configured limit.
3. Verify real access-token expiry, refresh rotation and reuse rejection,
   captured-token replay rejection after logout, and the configured eight-hour
   session cap. Do not copy tokens into reports or chat.

Record pass/fail, UTC time, and test-account role only. Do not record credentials,
tokens, CAPTCHA responses, or personal contact content. Remove disposable test
messages and images after verification.

## Evidence details — December 12, 2026

The procedures above do not mean every listed test remains outstanding. Reuse
`.checks/live-security-summary.json` and [supabase/VERIFICATION.md](supabase/VERIFICATION.md);
do not repeat successful administrator login, upload-matrix, contact
baseline/replay/fresh-control, or hosted refresh-token reuse-rejection evidence.

The latest live matrix records successful authenticated WebP upload, rejection of
corrupt/truncated/oversize/unsupported uploads, anonymous mutation denial, valid
contact delivery, sequential/concurrent consumed-token replay denial, and a fresh
contact control with exact inbox counts. The hosted Auth log correlation records
`refresh_token_already_used` for the grandparent token. The overall refresh-replay
verdict remains PENDING because the follow-up current-refresh and access-token
session-denial statuses were not persisted. No token replay should be repeated
solely to replace that record.

The real non-admin login, valid-CAPTCHA bad-password/Auth-throttle trial, wall-clock
expiry/session-cap checks, captured-token logout replay, and extra fresh-token race
are optional defense-in-depth for this single-admin personal portfolio; they are
not prerequisites to add to the release gate. The automated `cleanup` result
remains **PENDING/not-run**; the separate manual cleanup above is complete and
verified. Actual production HTTPS, redirects, CORS, Turnstile hostname and CDN
headers remain essential host-specific checks. They require confirmed hostname
assignment, exact origin configuration and an explicitly approved verification
deployment. Keep hosting approval unset until explicit approval.
