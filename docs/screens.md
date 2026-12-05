# Screen map

Every wireframe board with its planned route and access level. Routes are proposals; change them
when the real structure calls for it. "Leadership" means a signed-in R5 or R4. Paths use the Next.js
App Router.

## Unauthenticated

| Board | Screen                           | Route              |
| ----- | -------------------------------- | ------------------ |
| none  | Sign in (no board yet)           | `/login`           |
| none  | Second factor at sign-in         | `/login/verify`    |
| 7     | Leadership sign up (invite link) | `/invite/[token]`  |
| 7     | Invalid or expired link state    | `/invite/[token]`  |
| 11.1  | Setup: Database                  | `/setup`           |
| 11.2  | Setup: Admin account             | `/setup/admin`     |
| 11.3  | Setup: Alliances                 | `/setup/alliances` |
| 11.4  | Setup: Email (skippable)         | `/setup/email`     |
| 11.5  | Setup: Finish                    | `/setup/finish`    |

The sign-in page has no board. It was built to match the setup cards; send it back to the design
board if you want a different look.

## Leadership

| Board | Screen                        | Route                         |
| ----- | ----------------------------- | ----------------------------- |
| 1     | Chiefs roster                 | `/chiefs`                     |
| 1b    | Roster filters flyout         | `/chiefs` (client state)      |
| 2     | Add chief                     | `/chiefs/new`                 |
| 2b    | Chief profile, admin view     | `/chiefs/[id]`                |
| 2c    | Chief profile, non-admin view | `/chiefs/[id]`                |
| 2d    | Edit chief                    | `/chiefs/[id]/edit`           |
| 2e    | Remove chief confirmation     | dialog on `/chiefs/[id]/edit` |
| 3     | Events list                   | `/events`                     |
| 3b    | New event modal               | dialog on `/events`           |
| 4     | Event breakdown               | `/events/[id]`                |
| 5     | Assign chiefs to time slots   | `/events/[id]/assign`         |
| 8     | Alliances and settings        | `/settings`                   |
| 9     | Responsibilities              | `/responsibilities`           |
| 9b    | Edit responsibility modal     | dialog on `/responsibilities` |
| 9c    | Delete responsibility confirm | dialog on `/responsibilities` |
| 11    | Stock messages                | `/messages`                   |
| 11b   | Add or edit stock message     | dialog on `/messages`         |
| 10    | Account settings              | `/account`                    |
| 10b   | Set up two-factor             | dialog on `/account`          |

## Admin only

| Board | Screen            | Route                         |
| ----- | ----------------- | ----------------------------- |
| 6     | Leadership access | `/admin/leadership`           |
| 6c    | Invite modal      | dialog on `/admin/leadership` |
| 6b    | Email (SMTP)      | `/admin/email`                |

## Shell

The app shell is a left sidebar on desktop with the logo, a Viewing switch (Both, Main, Farm), the
leadership nav (Chiefs, Events, Responsibilities, Messages, Alliances and settings), an admin-only group
(Leadership access, Email), and an account block with sign out at the bottom. Every non-admin page
must also work at phone width, so the shell needs a compact mobile variant.

## Wireframe look

The wireframe uses a navy and blue palette (`#0e2240` sidebar, `#1d5fb0` primary, `#7cc4ff`
accent, `#f1f6fb` page background), IBM Plex Sans for text, and Lilita One for the wordmark. The
theme in `src/theme.ts` follows these values.
