# Alliance Tracker

Self-hosted alliance manager for Whiteout Survival leadership. Keep one chiefs roster across a main
and a farm alliance, log event time slots from the in-game vote, assign chiefs to slots, and track
who owns which leadership responsibility.

[![CI](https://github.com/chiefpansancolt/wos-alliance-manager-app/actions/workflows/ci.yml/badge.svg)](https://github.com/chiefpansancolt/wos-alliance-manager-app/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)

## Status

Early development. Every screen in the wireframes is built: first-time setup, sign-in, chiefs, events, responsibilities, leadership invites, settings, and account with two-factor.
The product plan lives in [`docs/`](docs):

- [Product overview](docs/product-overview.md)
- [Screen map](docs/screens.md)
- [Data model sketch](docs/data-model.md)

## Planned features

- Chiefs roster across up to two alliances, with farm accounts linked to their main
- Events with logged UTC time slots, chief-to-slot assignment, and participation ratings
- Leadership responsibilities, viewable by responsibility or by leader
- Invite-only access for R5 and R4 leadership, with an admin-only access page
- First-time setup wizard, optional SMTP for invite email, optional two-factor authentication
- Runs on your own server against your own PostgreSQL database

Chiefs are records, not users. Only R5 and R4 members sign in.

## Local development

Requires Node 24, pnpm, and a local PostgreSQL instance with an empty database.

```bash
cp .env.example .env     # then set DATABASE_URL and generate the two secrets
pnpm install
pnpm db:migrate          # creates the tables and generates the Prisma client
pnpm dev
```

Open http://localhost:3000. A fresh database routes straight into the first-time setup wizard.
Generate the secrets with `openssl rand -base64 32`. Other commands: `pnpm lint`, `pnpm typecheck`, `pnpm test`,
`pnpm build`.

## Contributing

See [CONTRIBUTING](.github/CONTRIBUTING.md). Commits follow Conventional Commits.

## License

[MIT](LICENSE)
