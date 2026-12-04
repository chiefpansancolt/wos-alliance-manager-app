# Alliance Tracker

Self-hosted alliance manager for Whiteout Survival leadership. Keep one chiefs roster across a main
and a farm alliance, log event time slots from the in-game vote, assign chiefs to slots, and track
who owns which leadership responsibility.

[![CI](https://github.com/chiefpansancolt/wos-alliance-manager-app/actions/workflows/ci.yml/badge.svg)](https://github.com/chiefpansancolt/wos-alliance-manager-app/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)

## Status

Early development. The repository has the app shell, tooling, and CI. Features are not built yet.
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
- One Docker image with an embedded PostgreSQL server, or bring your own Postgres

Chiefs are records, not users. Only R5 and R4 members sign in.

## Local development

Requires Node 24 and, once the data layer lands, a local PostgreSQL instance.

```bash
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:3000. Other commands: `npm run lint`, `npm run typecheck`, `npm run test`,
`npm run build`.

## Contributing

See [CONTRIBUTING](.github/CONTRIBUTING.md). Commits follow Conventional Commits.

## License

[MIT](LICENSE)
