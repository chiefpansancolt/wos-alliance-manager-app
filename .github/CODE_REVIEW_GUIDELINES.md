# Code review guidelines

Project-specific checks for a review, on top of the usual correctness and readability pass.

## Suppressions

Do not approve a new `eslint-disable` or `@ts-expect-error` without a documented reason. Fix the
underlying issue first.

## No em dashes

No em dashes in comments, docs, or user-facing strings. Use a comma, colon, period, or semicolon.
This is a deliberate style choice.

## Authorization

Enforce rank, admin-only pages, and invite rules on the server. UI hiding is never the gate. The
Leadership access and Email pages must reject non-admin requests at the route level.

## Time

Event times are stored and shown as 24-hour UTC. A change must not convert them to a local time zone
or apply a user preference to them.

## Mobile support

Every non-admin page must work at a phone width (about 375 to 428px). A change to a non-admin page
is not done until it has been checked there.

## Icons

Icons are inline SVG components from `src/app/_shared/ui/icons.tsx`. Never use a Unicode glyph as an icon.

## Settings sprawl

Do not add a user-facing setting for a small UI tweak. Prefer a fixed value or an existing theme
token unless the setting gives users real value.

## Related documentation

- [AGENTS.md](../AGENTS.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)
