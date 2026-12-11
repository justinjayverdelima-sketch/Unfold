# Unfold: required manual setup

Target only project **wyymhlrjmugyvgbxqbkd**:
https://supabase.com/dashboard/project/wyymhlrjmugyvgbxqbkd

The scoped MCP server can deploy SQL/functions but has no Auth-settings, user
creation, or Edge-secret-management tools. Complete these steps in this project
only. Do not send passwords, CAPTCHA secrets, service keys, or database credentials
in chat. The public-only preview on port 5500 intentionally cannot log in.

## 1. Auth

In **Authentication → Sign In / Providers**, enable email/password and turn OFF
**Allow new users to sign up** and **Allow anonymous sign-ins**. Disable unused
phone/social providers. Create users only through trusted Auth Users controls.
Require a minimum 12-character password.

In **Authentication → URL Configuration**, use `http://localhost:5501` for this
local test and allow the exact redirect `http://localhost:5501/admin/`.
Production later requires an exact HTTPS origin; do not use wildcard redirects.

Set JWT expiry to 600 seconds, refresh rotation ON, and reuse interval 10 seconds.
In **Authentication → Rate Limits**, set sign-in/sign-up limits to 5 attempts per
5 minutes per IP. Do not enable any paid feature or upgrade the plan. If an option
is unavailable on Free, record it as pending rather than changing the plan.

## 2. Turnstile and server secrets

Create a **Free Cloudflare Turnstile** widget named UNFOLD. Allow `localhost` for
local testing. Keep the real domain restricted when a production hostname exists.
Copy its **public site key** into `chapters-globe/config.js` → `turnstileSiteKey`.
The secret key belongs only in the following server settings.

In Supabase **Authentication → Bot and Abuse Protection**
(https://supabase.com/dashboard/project/wyymhlrjmugyvgbxqbkd/auth/protection),
enable CAPTCHA, choose Turnstile, paste its **secret key**, and save.

In **Edge Functions → Secrets**, add:

| Name | Value |
|---|---|
| `ALLOWED_ORIGINS` | `http://localhost:5501,http://127.0.0.1:5501` |
| `TURNSTILE_SECRET_KEY` | The Turnstile secret, entered here only |
| `RATE_LIMIT_SECRET` | A fresh 64-character hexadecimal random value generated in your password manager (32 random bytes) |

Do not replace Supabase's built-in server secrets. No service key is needed in
frontend code or chat. If secrets are missing, affected functions fail closed.

## 3. Administrator creation

In **Authentication → Users → Add user → Create new user**, create the intended
administrator using an email you control and a strong unique password kept in your
password manager. Complete email verification as appropriate. Do not enable
public registration to do this, and do not put passwords in source files.

Copy that user's UUID. Either provide only the UUID here so the explicitly chosen
account can be authorized, or run the following in this project's trusted SQL
editor after replacing the placeholder:

```sql
insert into private.admin_users(user_id)
values ('<YOUR_AUTH_USER_UUID>');
```

Never derive administrator status from user metadata. To revoke access:

```sql
update private.admin_users set disabled_at=now()
where user_id='<YOUR_AUTH_USER_UUID>';
```

For live non-admin testing, create a separate disposable test user through the
same trusted Users screen and **do not** add it to `private.admin_users`.

## 4. Local test and evidence

Serve the full website separately from the isolated preview, on localhost port
5501 (for example PowerShell: `$env:PORT='5501'; npm.cmd run serve`). Open
`http://localhost:5501`. Triple-click only the first **A** within 1.5 seconds,
or visit `/admin/login/`. Enter credentials directly in the browser, never chat.

After setup, report only: settings completed, the public site key, and the intended
administrator UUID. Live positive Auth/CAPTCHA/upload/CMS tests remain pending
until these are available. A deployed function or passing mocked UI test does not
prove those real services are configured.
