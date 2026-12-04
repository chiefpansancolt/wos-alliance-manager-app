# Contributing

Thanks for taking a look at this project.

## Getting set up

See the [README](../README.md#local-development) for local setup.

## Filing an issue

Use the [bug report](ISSUE_TEMPLATE/bug_report.yml) or
[feature request](ISSUE_TEMPLATE/feature_request.yml) template. For a bug, include how you run the
app (Docker image or local development), the version or tag, and any relevant logs.

## Opening a pull request

- Fill out the [pull request template](PULL_REQUEST_TEMPLATE.md). The checklist covers what should
  pass locally before you open it.
- See [CODE_REVIEW_GUIDELINES.md](CODE_REVIEW_GUIDELINES.md) for what a review checks.
- [CODEOWNERS](CODEOWNERS) lists who is requested for review.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):
`type(scope): subject`, for example `fix(events): keep unassigned chiefs in the copied list`. A
commit-msg hook enforces the format. Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`,
`perf`, `test`, `build`, `ci`, `chore`, `revert`. `feat` and `fix` drive the version bump, so pick
the type with care.

## Code style

Prettier and ESLint run on commit through `lint-staged`. Run `npm run lint` and
`npm run typecheck` before you open a pull request.
