# Remaining live security checks

Run these against the existing UNFOLD local server at `http://127.0.0.1:5501`
and the authorized Supabase project. Do not deploy the website or set
`UNFOLD_HOSTING_APPROVED` during these checks. Use a disposable test message,
image, and non-admin account; remove test data through the existing CMS UI.

## WebP decoder

1. Sign in as the approved administrator and open the CMS image editor.
2. Upload a normal image to a draft. Confirm it saves, previews, and remains WebP.
3. Try a truncated/corrupt WebP, an image over 2 MiB, and a non-WebP file.
   Confirm each is rejected and no Storage object or media row is created.
4. Confirm an unauthenticated request to `admin-media` remains denied.

## CAPTCHA single-use behavior

1. Submit the contact form once with a newly completed valid Turnstile challenge;
   confirm one inbox message arrives.
2. Replay the same token sequentially and in two near-simultaneous submissions.
   Confirm no additional message is stored. Complete a fresh challenge for any
   further submission. Do not log or save token values.

## Auth boundaries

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

These live checks are outstanding. Prior successful administrator login, normal
authenticated uploads, publishing, contact delivery/inbox, and logout evidence is
retained in `supabase/VERIFICATION.md`; do not repeat those successful flows.
Local decoder/replay tests, real local PostgreSQL contention, hosted rolled-back
claim/privilege assertions, and function boot/denial checks already passed.
Actual production-host HTTPS, redirects, CORS, Turnstile hostname and response
headers can only be checked after an approved hostname exists.
