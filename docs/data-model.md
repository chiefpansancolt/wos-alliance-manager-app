# Data model sketch

A first pass at the entities the wireframes imply. This is not the Prisma schema. It exists so the
schema work starts from a shared list instead of a blank file.

## Entities

`Site` holds the single-instance settings: logo, Discord invite link, public address, default invite
expiry, and whether setup is complete.

`Alliance` has a name, tag, state or server number, and a kind of `main` or `farm`. A site has one
main alliance and at most one farm alliance.

`User` is a leadership login: username, display name, email, password hash, rank (`R5` or `R4`),
`isSiteAdmin`, preferences (language, date format, number format, theme), and TOTP state. There is
at most one R5.

`UserAllianceAccess` links a user to the alliances they manage, set by their invite.

`Invite` has a token hash, invited email, rank, alliance access, expiry, and status (pending,
active, expired, revoked).

`Chief` is a record, not a login: name, game chief ID (unique), R level (`R1` to `R5`), furnace level,
power, region, status (`active`, `casual`, `inactive`, `away`), alliance, account type (`main` or
`farm`), and a nullable link to a main chief. Furnace level is stored as 1 to 40, where 31 to 40 mean
`FC1` to `FC10`. The link is required when saving a farm account, but the column stays nullable so a
farm account survives its main being removed. `ChiefNote` holds free-text notes per chief with the
author and timestamps.

`Event` has a name, alliance scope (`main`, `farm`, or `both`), and a status derived from its slots
or dates.

`EventSlot` has an event, a UTC time of day, and an in-game vote count.

`EventAssignment` links a chief to an event and, optionally, to one slot, plus a participation
rating (`always`, `usually`, `sometimes`, `rarely`). A chief with no rating shows as not rated, and
a chief with no slot shows as unassigned.

`Responsibility` has a name and description. `ResponsibilityAssignment` links it to R5 and R4 chiefs.

`SmtpSettings` stores the mail host, port, username, encrypted password, from name, and from
address. Admin only.

## Rules carried over from the wireframes

- Time is stored and shown as 24-hour UTC. Preferences never change this.
- A chief with an account type of farm must have a linked main chief.
- Removing a chief deletes it for good, with its notes and event assignments. Board 2e says so
  explicitly. Linked farm accounts are kept and unlinked.
- Authorization is enforced on the server. Hiding a page in the UI is a convenience, not the gate.
  The two admin pages must reject non-admin requests at the route level.
