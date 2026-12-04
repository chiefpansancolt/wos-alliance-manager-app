# AGENTS.md

Guide for AI agents working in this repository.

## Project overview

Alliance Tracker is a self-hosted web app for Whiteout Survival alliance leadership: a chiefs roster
across up to two alliances, event time slot logging and chief assignment, and leadership
responsibilities. It is built the same way as CoreBudget: a single Next.js app, Postgres, and one
Docker image for self-hosting.

- Repository: https://github.com/chiefpansancolt/wos-alliance-manager-app
- License: MIT
- Language: TypeScript (React)
- Build system: npm, single package (not a monorepo)
- Product plan: `docs/product-overview.md`, `docs/screens.md`, `docs/data-model.md`

The repo is in the prep phase. Only the app shell, tooling, and CI exist. Features are built from
the screen map in `docs/screens.md`.

## Commands

Run every command from the repository root.

```bash
npm run dev            # development server
npm run typecheck      # next typegen && tsc --noEmit (run before committing)
npm run lint
npm run format         # write
npm run format:check
npm run test           # vitest
npm run build
npm run knip           # unused code and dependency check
```

## Stack

- Next.js 16 with Turbopack and the App Router. Read the relevant guide in
  `node_modules/next/dist/docs/` before writing Next.js code; APIs differ from older versions.
  Request APIs such as `params`, `searchParams`, `cookies()`, and `headers()` are async.
- UI: MUI v9 with `AppRouterCacheProvider`. Use `sx` for layout, not system props. The theme lives
  in `src/theme.ts` and follows the wireframe palette.
- Planned, not installed yet: PostgreSQL with Prisma 7 and the `pg` driver adapter, `iron-session`
  for sessions, `argon2` for passwords, `otplib` for TOTP, `nodemailer` for invites, `zod` for
  validation, `next-intl` for UI strings, `node-cron` for in-process jobs. Add each dependency in
  the change that first uses it.
- Self-hosting: one Docker image with embedded Postgres supervised by s6-overlay, modeled on
  CoreBudget's `Dockerfile` and `docker/` directory. Not added yet.

## Decisions to keep

- Only R5 and R4 sign in. Chiefs are records and never need an account.
- There is no self-service sign-up. Leadership joins by invite link only.
- Event times are stored and shown as 24-hour UTC. User preferences never change this.
- Enforce authorization on the server. UI hiding is never the gate. The Leadership access and Email
  pages are admin only.
- Every non-admin page must work at a phone width (about 375 to 428px). A page is not done until it
  has been checked there.
- No game API integration. All data is entered by hand.

## Code style

- Prettier enforces formatting (`.prettierrc.json`). Run `npm run format` instead of hand-formatting.
- Icons come from `@mui/icons-material`. Never use a Unicode glyph as an icon.
- No hover-only interactions. Every hover action needs a tap equivalent.
- No em dashes in comments, docs, or user-facing strings. Use a comma, colon, period, or semicolon.
- Default to no comment. Comment only a non-obvious constraint, and explain why, not what.

## Commits and versioning

Commit messages follow Conventional Commits: `type(scope): subject`. A `commit-msg` hook runs
commitlint. Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`,
`chore`, `revert`.

`feat` bumps the minor version. `fix` and `perf` bump the patch version. A breaking change bumps the
major version. `npm run release` runs `commit-and-tag-version`, which updates `package.json`,
`CHANGELOG.md`, and the git tag. Do not edit the version by hand. Use
`npm run release -- --first-release` for the first tag.

## Before committing

- [ ] `npm run lint`, `npm run typecheck`, and `npm run build` pass
- [ ] UI changes were checked in a browser, including a phone-width viewport for non-admin pages
- [ ] No em dashes were added

## Review guidelines

See [.github/CODE_REVIEW_GUIDELINES.md](.github/CODE_REVIEW_GUIDELINES.md).
