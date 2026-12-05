# AGENTS.md

Guide for AI agents working in this repository.

## Project overview

Alliance Tracker is a self-hosted web app for Whiteout Survival alliance leadership: a chiefs roster
across up to two alliances, event time slot logging and chief assignment, and leadership
responsibilities. It is built the same way as CoreBudget: a single Next.js app on Postgres that you
host yourself.

- Repository: https://github.com/chiefpansancolt/wos-alliance-manager-app
- License: MIT
- Language: TypeScript (React)
- Build system: pnpm, single package (not a monorepo)
- Product plan: `docs/product-overview.md`, `docs/screens.md`, `docs/data-model.md`

The first-time setup wizard is built (`src/app/setup`). Sign-in and the leadership features come
next, built from the screen map in `docs/screens.md`.

## Commands

Run every command from the repository root.

```bash
pnpm dev            # development server
pnpm typecheck      # next typegen && tsc --noEmit (run before committing)
pnpm lint
pnpm format         # write
pnpm format:check
pnpm test           # vitest
pnpm build
pnpm knip           # unused code and dependency check
pnpm db:migrate     # apply and create migrations (also regenerates the client)
pnpm db:generate    # regenerate the Prisma client after a schema change
```

## Stack

- Next.js 16 with Turbopack and the App Router. Read the relevant guide in
  `node_modules/next/dist/docs/` before writing Next.js code; APIs differ from older versions.
  Request APIs such as `params`, `searchParams`, `cookies()`, and `headers()` are async.
- UI: Tailwind CSS v4 with no component library. Colors are CSS variables in `src/app/globals.css`
  with light and dark values that follow the system setting; use the semantic classes (`bg-surface`,
  `text-muted`, `border-line`, `bg-primary`). The sidebar and sign-in header use the fixed `navy`
  colors. Shared pieces live in `src/app/_shared/ui` (button, alert, panel, chip, dialog, choice) and
  `src/app/_shared/forms`. Modals and flyouts use the native `<dialog>` element through `Dialog` and
  `SideSheet`. `prettier-plugin-tailwindcss` sorts class names.
- Data: PostgreSQL through Prisma 7 with the `pg` driver adapter. The datasource URL lives in
  `prisma.config.ts`. The client is generated into `src/generated/prisma` (gitignored). Always import
  `prisma` from `src/lib/prisma.ts`. Never edit a migration that has shipped.
- Auth: `iron-session` cookie that points at a `UserSession` row, `argon2` password hashes. The SMTP
  password is encrypted with `APP_ENCRYPTION_KEY` (`src/lib/crypto.ts`). Keep `argon2` imports out of
  client components; shared constants live in `src/lib/auth/passwordPolicy.ts`.
- Validation: `zod` schemas in `src/lib/setup/schemas.ts`. Server actions return field errors and never
  echo password fields back.
- Scheduled jobs: `node-cron`, registered in-process by `registerJobs` (`src/lib/jobs/register.ts`) from
  `src/instrumentation.ts`, which only runs on the Node runtime. Each server process runs its own copy, so
  jobs must be safe to repeat. `removeStaleRecords` runs at startup and hourly: it deletes sessions idle
  for 7 days, invites expired for 30 days, and password reset links as soon as they expire. Jobs log to
  stdout and never block startup.
- Languages: `next-intl` with no locale routing. The 19 languages are listed in `src/i18n/locales.ts`;
  the locale comes from the `wos_locale` cookie (set at sign-in and when preferences are saved), then
  the `Accept-Language` header. English is the source (`src/i18n/messages/en.json`), and a key a
  language leaves out reads as English. `es-419` only holds its differences over `es`.
- Self-hosting: there is no Docker image, and none is planned. The operator runs the Next.js server
  (`pnpm build`, then `pnpm start`) against their own PostgreSQL and applies migrations with
  `pnpm exec prisma migrate deploy`.

## First-time setup

`Site.setupStep` stores wizard progress. `src/proxy.ts` sends every request to `/setup` until the step
is `complete`, then locks `/setup` and sends it to `/`. Each step page and action calls
`requireSetupStep` or `requireAdminSetupStep` (`src/app/setup/guard.ts`), which block skipping ahead
and require the admin session from step 3 on. Going back is allowed and every step saves with an
upsert.

## Sign-in and the app shell

`src/proxy.ts` sends signed-out requests to `/login?next=...`. `safeNextPath` accepts only same-site
paths, so a crafted `next` cannot redirect off site. Sign-in answers wrong password and unknown user
with the same message and the same response time, and locks an identifier for 15 minutes after 10
failures (in memory, single process). Signed-in pages live in `src/app/(app)`; its layout calls
`requireUser`, and admin pages call `requireSiteAdmin`, which answers 404 to other leadership. The
Both, Main, and Farm Viewing switch is a `viewing` cookie read by `src/lib/viewing.ts`. Pages that list
chiefs or events must filter by it.

## Chiefs

Code lives in `src/app/(app)/chiefs` and `src/lib/chiefs`. The roster reads filters from the URL
(`parseRosterQuery`, `rosterQueryString`), so filtered views are linkable, and it respects the
Viewing cookie. Furnace level is stored 1 to 40 (31 to 40 are FC1 to FC10); power is a `BigInt` in
the database and a number in the app. Every chief action checks the signed-in user on the server.
Notes can be changed by their author or the site admin, and that check lives in the action, not in
the buttons. A farm account needs a main on save, but removing a main only unlinks its farms.
A chief's region is an IANA time zone ID from the curated `TIME_ZONES` list (`src/lib/timeZones.ts`);
`timeZoneLabel` builds the label, such as "(UTC-05:00) Eastern Time (New York)", with `Intl`, so the
offset follows daylight saving and the zone name follows the viewer's language.
"Refresh from game" (`refreshChiefsFromGame`) looks up every chief in the current Viewing scope by
game ID in batches of 50 and updates only name, power, furnace level and avatar. The game reports a raw
furnace level, and `furnaceFromGameLevel` turns it into a whole FC level (FC5-1 is stored as FC5). It
stops at the first rate limit or failure and reports what it did. Avatars are `https` URLs only, and the
hosts are allowed in the CSP in `next.config.ts`.

## Events

Code lives in `src/app/(app)/events` and `src/lib/events`. Times are stored as minutes after midnight
UTC and shown through `formatTimeOfDay`. Saving the assignments page replaces every assignment for the
event in one transaction. Editing an event keeps a time slot's id, so chiefs stay linked when a time is
changed; slots are parked on negative minutes first so two slots can swap times. Never filter with an
empty `NOT: {}`; Prisma treats it as matching everything.

## Responsibilities

Code lives in `src/app/(app)/responsibilities` and `src/lib/responsibilities`. Add, edit, and delete are
dialogs on one page, and the chief profile can also set a chief's assignments. Only R5 and R4 chiefs can
hold a responsibility: `validLeaderIds` drops any other id the form sends, and `updateChief` clears a
demoted chief's assignments. Reuse `LEADER_LEVELS` instead of repeating the R levels.

## Stock messages

Code lives in `src/app/(app)/messages` and `src/lib/messages`. A stock message is a title and a body that
leaders copy into the game. Any signed-in leader can add, edit, and delete them. The body is capped at
`STOCK_MESSAGE_MAX_LENGTH` (250, a working figure because the game does not publish one) and the title at 60. Lengths count characters, not UTF-16 units, so an emoji is one character, and `normalizeLineBreaks`
turns the `\r\n` a browser submits into `\n` before counting. Change the cap in `limits.ts` only.

## Leadership access

Code lives in `src/app/(app)/admin`, `src/app/invite/[token]`, and `src/lib/invites`. Invite tokens are
256-bit random values. Lookups use the SHA-256 hash, and the encrypted copy exists only so the admin can
copy a link again. Accepting an invite claims it by deleting the row inside the transaction, so one link
cannot make two accounts. Only one R5 may exist, counting unused invites, and both the invite and the
accept step check it. Mail settings share `src/lib/email/settings.ts` between setup and the Email page.
Password resets work the same way: `sendPasswordReset` stores only a hash and emails the link, and
`resetPassword` claims the token by deleting it inside the transaction. Link tokens come from
`src/lib/auth/token.ts`. Do not show a reset link to the admin. Dialog forms reset after a failed submit, so echo every control (checkboxes too) through
`state.values` or it snaps back to its default.

## Settings and account

Settings (`src/app/(app)/settings`) are visible to every leader and editable by the site admin only; the
actions call `requireSiteAdmin`. The logo is stored in the database and served by the public `/logo`
route, which sets its own sandbox policy (the app-wide headers in `next.config.ts` skip `/logo`) and is
requested as `/logo?v=<version>` so it can be cached for a year. `checkLogo` reads the file's own bytes
and refuses SVGs with scripts. Until a logo is uploaded, `Brand` draws the default shield mark. The tab
icon is `src/app/icon.svg`, which holds the same artwork on a navy square; change both together. `serverActions.bodySizeLimit` is 2 MB so a 1 MB upload fits.

Account (`src/app/(app)/account`) holds profile, password, preferences, and two-factor. Preferences are
mirrored into the `wos_prefs` cookie at sign-in and on save, so any page can format dates and numbers
without a database read. Colors use CSS `light-dark()`, and `data-theme` on the root element forces a
choice. Sign-in with two-factor sets a short-lived `wos_pending_2fa` cookie and sends the person to
`/login/verify`; no session exists until the code passes. TOTP codes use `otplib` with replay
protection through `twoFactorLastStep`. Anything sensitive (changing the password, making new recovery
codes, turning two-factor off) re-checks the password through `confirmPassword`, which shares the
sign-in lockout.

## Translations

No user-visible text in code. Components call `useTranslations("<namespace>")` (also in non-async server
components); async pages and actions call `getTranslations`. Validation schemas are factories that take
the `validation` translator (`createChiefSchema(v)`), because their messages must follow the person's
language. Labels for enums are catalog keys (`labels.status.active`), never module-level text. Plurals pass
the count for the plural choice and a formatted `amount` for display; never use `#`. Use logical Tailwind
classes (`ms-*`, `text-start`, `end-0`) so Arabic mirrors. `pnpm i18n:check` lists hardcoded text and
must print 0. To add or change a language, run `pnpm i18n:catalog flatten` for the numbered English
source and `pnpm i18n:catalog unflatten <code> <file>` to validate and write a catalog. The catalog test
checks every language has the English keys and formats without errors.

Security rules, controls, deployment needs, and open gaps are in `docs/security.md`. Keep it current when
you change authentication, sessions, redirects, uploads, or headers.

## Decisions to keep

- Only R5 and R4 sign in. Chiefs are records and never need an account.
- There is no self-service sign-up. Leadership joins by invite link only.
- Event times are stored and shown as 24-hour UTC. User preferences never change this.
- Enforce authorization on the server. UI hiding is never the gate. The Leadership access and Email
  pages are admin only.
- Every non-admin page must work at a phone width (about 375 to 428px). A page is not done until it
  has been checked there.
- Chief data is entered by hand. The only game data source is the optional "Refresh from game" button
  (`src/lib/gameStats`), which needs `FROSTY_KEY` and never blocks the rest of the app.

## Code style

- Prettier enforces formatting (`.prettierrc.json`). Run `pnpm format` instead of hand-formatting.
- Icons are inline SVG components in `src/app/_shared/ui/icons.tsx`. Never use a Unicode glyph as an icon.
- Accessibility. Every page has one `main` landmark and one `h1`. The app shell has a skip link to
  `#main-content`. A control with `aria-label` must contain its visible text in that name. Text must meet
  4.5:1 contrast in light and dark, so never put two `text-*` color classes on one element (the later rule
  in the stylesheet wins, not the later class). Field errors use `role="alert"`. Interactive targets are
  at least 44px. Run axe (WCAG 2.2 A and AA) over the changed pages in both color schemes before calling
  UI work done.
- No hover-only interactions. Every hover action needs a tap equivalent.
- No em dashes in comments, docs, or user-facing strings. Use a comma, colon, period, or semicolon.
- Default to no comment. Comment only a non-obvious constraint, and explain why, not what.

## Commits and versioning

Commit messages follow Conventional Commits: `type(scope): subject`. A `commit-msg` hook runs
commitlint. Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`,
`chore`, `revert`.

`feat` bumps the minor version. `fix` and `perf` bump the patch version. A breaking change bumps the
major version. `pnpm release` runs `commit-and-tag-version`, which updates `package.json`,
`CHANGELOG.md`, and the git tag. Do not edit the version by hand. Use
`pnpm release --first-release` for the first tag.

## Before committing

- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm build` pass
- [ ] UI changes were checked in a browser, including a phone-width viewport for non-admin pages
- [ ] No em dashes were added

## Review guidelines

See [.github/CODE_REVIEW_GUIDELINES.md](.github/CODE_REVIEW_GUIDELINES.md).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
