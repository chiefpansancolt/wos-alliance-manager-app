# Security notes

What the app protects, what the operator must provide, and what is still open. Last reviewed in the
security pass of 2026-12-05.

## Controls in place

- **Authentication.** Argon2id password hashes. Sign-in answers wrong password and unknown user with the
  same message and the same response time. Ten failures lock an identifier for 15 minutes, and the
  password re-check and the second factor have their own locks. Two-factor uses TOTP with replay
  protection, and recovery codes are 80 random bits stored as hashes.
- **Sessions.** An encrypted cookie that points at a database row, so a session can be revoked. Idle
  sessions stop working after 24 hours. A password change or reset revokes the other sessions, and a new
  sign-in revokes the browser's earlier one.
- **Authorization.** Every server action calls `requireUser` or `requireSiteAdmin` itself. The proxy is a
  convenience and is never the gate. Admin pages answer 404 to other leaders.
- **Links.** Invite and reset tokens are 256 random bits. The database keeps their hashes, and using one
  deletes it inside a transaction, so a link cannot make two accounts or two resets.
- **Redirects.** `safeNextPath` accepts same-site paths only and rejects control characters, which a
  browser strips from a URL (`/<tab>/host` becomes `//host`).
- **Uploads.** The logo is checked by its bytes. SVG files with scripts are refused, and `/logo` serves
  them in an empty sandbox.
- **Headers.** HSTS, `nosniff`, a strict referrer policy, a permissions policy, and a CSP with
  `frame-ancestors 'none'`. The server does not announce its framework.
- **Secrets.** The SMTP password is encrypted with `APP_ENCRYPTION_KEY`. The game data key is read from
  the environment on the server and never reaches the browser.
- **Supply chain.** CI runs `pnpm audit --prod --audit-level high`. Dependabot and CodeQL are on.

## What the operator must provide

- **HTTPS.** Session cookies are `Secure` in production. Serve the app only over HTTPS.
- **A reverse proxy that sets the host headers.** Server Actions compare `Origin` with the host they are
  served from. If the proxy rewrites the host, pass `X-Forwarded-Host` or set
  `experimental.serverActions.allowedOrigins`, and do not disable the check.
- **Strong secrets.** `SESSION_SECRET` (32 or more characters) and `APP_ENCRYPTION_KEY` from
  `openssl rand -base64 32`. Losing the encryption key makes the saved SMTP password unreadable.
- **One server process.** Sign-in locks and scheduled jobs live in memory, so each process has its own.
- **Finish setup first.** Until the setup wizard completes, whoever opens the site first can create the
  admin account. Complete it before the address is public.
- **Access logs.** Invite and reset links carry their token in the URL path. Do not ship proxy access
  logs to places that more people can read than the admin can.

## Known gaps

1. **Setup is open until it is finished.** A `SETUP_TOKEN` that the wizard must be given would close
   this. This is the highest remaining risk for a fresh public deployment.
2. **The sign-in lock can be abused.** Anyone who knows a username can lock it for 15 minutes with ten
   wrong guesses. There is no per-address limit, because the client address is only trustworthy behind a
   configured proxy.
3. **The CSP allows inline scripts.** Next.js needs a nonce to avoid this. React escapes all output and
   nothing renders raw HTML, so the exposure is small, but a nonce CSP would remove it.
4. **Changing an email does not re-check the password.** The email is the target of admin-sent resets and
   a sign-in name. Password changes, two-factor changes and recovery code changes do re-check it.
5. **"Refresh from game" has no cooldown.** Any leader can spend the game data quota.
6. **`manages` is stored but not enforced.** Every leader can edit every alliance's data.
