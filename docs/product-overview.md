# Product overview

Alliance Tracker is a self-hosted web app for the leadership of a Whiteout Survival alliance. It
keeps one roster of chiefs across up to two alliances (usually a main and a farm alliance), logs
the event times the alliance votes on in game, and records which chief takes which time slot. It
also tracks who owns which leadership responsibility.

The design source is a wireframe canvas with 26 boards. `docs/screens.md` maps every board to a
route, and `docs/data-model.md` lists the entities the boards imply.

## Who uses it

Only R5 and R4 members of the alliance sign in. There is one R5. The site admin can be any rank.
Chiefs are records, not users: a chief never needs an account. This keeps the user table small and
the access model simple.

## What it does

The Chiefs roster is the center of the app. Each chief has a name, an in-game chief ID, an R level
(R1 to R5), a furnace level (1 to 30, then FC1 to FC10), power, a region (a time zone from a curated list), an activity status
(Active, Casual, Inactive, Away), and an alliance. Alliance and account type are separate: a farm
account can sit in either alliance, and a farm account links back to its main chief.

Events are added ad hoc. For each event, leadership logs the top time slots from the in-game vote
(24-hour UTC), then links each chief to the slot they picked. Each chief also gets a participation
rating for the event: Always, Usually, Sometimes, or Rarely. The event breakdown page shows chiefs
grouped by slot, the vote counts, and who is still unassigned, with a button to copy the
unassigned list.

Responsibilities are named leadership duties (event coordination, recruitment, rally calls). Any
R5 or R4 can create and edit them and assign R5 and R4 chiefs. The page has a by-responsibility
view and a by-leader view.

Settings hold the site logo, a stored Discord invite link, and the alliance definitions (name, tag,
state or server). Each user has an account page for profile, password, optional two-factor
authentication, and display preferences (language, date format, number format, theme). Event times
always render as 24-hour UTC regardless of preferences.

Two pages are admin only: Leadership access (invites, ranks, which alliances each person manages,
default invite expiry) and Email (SMTP used to send invites).

## First-time setup

A five-step wizard runs once on a fresh install, before anyone has signed in: Database, Admin
account, Alliances, Email (skippable), Finish. The database connection comes from server
environment variables, not from the wizard. The wizard shows its status and collects the public
address used in invite links.

## Chiefs

Removing a main chief deletes the chief, their event assignments, and their notes. Linked farm
accounts are kept and unlinked, and show as Unlinked on the roster until someone links a new main.
Any R5 or R4 can add, edit, or remove chiefs. Notes can be edited or deleted by their author, and by
the site admin. Note times show as 24-hour UTC.

## Events

Events are the general events the alliance runs, such as Bear Trap. The app tracks each event as a
whole and the times members are able to attend it. It does not track individual occurrences, dates,
or who took part in each one.

Each event has a name, a scope (both alliances, main only, or farm only) and a list of times
(24-hour UTC), with an optional in-game vote count per time. The time with the most votes is marked
Top time. Leadership links each chief in scope to one of the times and rates how often they take
part: Always, Usually, Sometimes, or Rarely. Regular participants are the chiefs rated Always or
Usually.

The wireframes do not show how to fix or remove an event, so the breakdown page has an Edit event
dialog (name, scope, and times) and a Delete event button. Removing a time unassigns the chiefs linked
to it. Narrowing the scope removes assignments for chiefs outside it.

## Stock messages

A stock message is a reusable text leadership sends in the game, such as a recruiting post or an event
reminder. It has a title that says what it is for and a body capped at 250 characters, a working figure
because the game does not publish its limit. The page shows each message as a card with the full text, a
Copy button, and an Edit button. Any signed-in leader can add, edit, and delete them.

## Responsibilities

A responsibility is a named leadership duty with a description and one or more assigned leaders, such
as Recruitment or Rally calls. Only R5 and R4 chiefs can hold one. Any R5 or R4 can add, edit, assign,
and delete them. The page shows them two ways: by responsibility, and by leader (every R5 and R4 chief,
including those with none). A leader's chief profile lists their responsibilities and has an Edit
assignments button. Deleting a responsibility removes it from every leader. A chief who is changed to
R3 or lower gives up their responsibilities.

## Leadership access and invites

Only the site admin can open Leadership access and Email. The access page lists every leader and every
unused invite with rank, admin status, the alliances they manage, expiry, and status. The admin invites
someone by email address, display name, rank (R5 or R4), site admin or not, and which alliances they
manage. The invite can be emailed from the admin's own mailbox or created as a link to copy. Links last
3, 7, or 30 days, and the default is a setting. Each link works once, because the email address is
locked to the invite.

The invitee opens the link, checks their display name, sets a password, and is signed in. Their rank and
alliance access come from the invite. A username is made from their email address; they can change it
later on the Account page. There is one R5: an R5 account, or an unused R5 invite, holds the seat until
it is revoked. The admin can revoke an unused invite or remove a leader. Removing a leader signs them out
and keeps the notes they wrote. The admin cannot remove themselves or the last site admin.

## Password reset

Only the site admin can start a password reset. On Leadership access, Reset password on a leader emails
that leader a link to set a new password. The admin never sees the link, so a reset cannot be used to
take over an account. The link works once and expires after an hour, and a newer reset replaces an older
one. The leader's current password keeps working until they use the link. Setting the new password signs
out all their devices and sends them to sign in. Two-factor stays required if they turned it on. The
button is disabled until email is set up. Leaders change their own password on the Account page.

The Email page holds the SMTP settings that invites use, with a test button. The same fields appear in
first-time setup.

## Alliances and settings

Everyone in leadership can open Alliances and settings, but only the site admin can change it. The
page holds the site logo, a stored Discord invite link, and the main and optional farm alliance (name,
tag, and state or server). The logo is a PNG, JPG, or SVG up to 1 MB. It replaces the default mark in the
sidebar and on the sign-in, setup, and invite pages. Any leader can copy the Discord link. The farm
alliance cannot be removed while chiefs or farm-only events still use it.

## Account settings

Each leader can change their username, display name, email, and password. Changing the password signs
out their other devices. Preferences are the theme (match the device, light, or dark), the date format,
and the number format. Event times always stay 24-hour UTC. Language is listed but only English is
available until the app is translated.

Two-factor authentication is optional and uses an authenticator app. After scanning the QR code and
entering a code, the leader gets ten one-time recovery codes, shown once. From then on, sign-in asks for
a code after the password. A code works once, and a recovery code works once. Turning it off or making
new recovery codes needs the password.

## Self-hosting

The operator runs the Next.js server on their own machine against their own PostgreSQL database,
set through `DATABASE_URL`. There is no Docker image.

## Out of scope

No self-service sign-up: leadership joins by invite link only. Chief data is entered by hand; the only game data
source is the optional "Refresh from game" button on the Chiefs page, which fills name, power, furnace
level and avatar from the Whiteout Stats API when `FROSTY_KEY` is set. Chiefs never sign in.

## Open questions

These came up while reading the wireframes and need an answer before the schema is final.

- Does a leadership user link to a chief record? The invite list shows entries like Chief_A (R5),
  which suggests yes, but the sign-up form only asks for a display name. Today they are separate.
- "Alliances they can manage" is stored on each leader but nothing enforces it yet. Decide what a
  leader may do per alliance before wiring it in.
- Is "Viewing: Both / Main / Farm" a per-user preference or a per-browser filter? It is built as a
  per-browser cookie for now. The switch only shows when a farm alliance exists.
- The profile's Event details table in the wireframe has a Last event column. Events are not tracked
  per occurrence, so the column is left out.
- Two-factor authentication is optional, as the account page suggests. Say if it should be required.
