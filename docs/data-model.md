# Data model sketch

A first pass at the entities the wireframes imply. This is not the Prisma schema. It exists so the
schema work starts from a shared list instead of a blank file.

## Entities

`Site` holds the single-instance settings: the logo image and its type, a version stamp for caching it,
the Discord invite link, the public address, the default invite expiry, and whether setup is complete.

`Alliance` has a name, tag, state or server number, and a kind of `main` or `farm`. A site has one
main alliance and at most one farm alliance.

`User` is a leadership login: username, display name, email, password hash, rank (`R5` or `R4`),
`isSiteAdmin`, preferences (language, date format, number format, theme), and TOTP state. There is
at most one R5.

A user has a `manages` list of the alliances they manage, set by their invite. Site admins manage every
alliance. Nothing enforces it yet.

`Invite` has the invited email (unique), display name, rank, admin flag, alliances, an expiry, a SHA-256
token hash for lookup, and the token encrypted with `APP_ENCRYPTION_KEY` so an admin can copy the link
again. It is deleted when accepted or revoked. An expired invite stays in the list until revoked or
replaced by a new invite for the same email. `Site.inviteExpiryDays` sets the default link length.

`User` also stores preferences (`language`, `theme`, `dateFormat`, `numberFormat`) and two-factor state: the
TOTP secret encrypted with `APP_ENCRYPTION_KEY`, an enabled flag, and the last accepted time step so a
code works only once. `RecoveryCode` keeps a SHA-256 hash of each one-time code and when it was used.

`Chief` is a record, not a login: name, game chief ID (unique), R level (`R1` to `R5`), furnace level,
power, region (an IANA time zone ID such as `America/New_York`), avatar URL, status (`active`, `casual`, `inactive`, `away`), alliance, account type (`main` or
`farm`), and a nullable link to a main chief. Furnace level is stored as 1 to 40, where 31 to 40 mean
`FC1` to `FC10`. The link is required when saving a farm account, but the column stays nullable so a
farm account survives its main being removed. `ChiefNote` holds free-text notes per chief with the
author and timestamps.

`Event` is a general event the alliance runs, such as Bear Trap: a name and a scope (`both`, `main`, or
`farm`). It has no dates and no status, and individual occurrences are not tracked.

`EventSlot` is a time that won the in-game vote, stored as minutes after midnight UTC, with optional
votes and the order it was entered in. A time is unique within its event.

`EventAssignment` links a chief to an event, optionally to one slot, with an optional participation
rating (`always`, `usually`, `sometimes`, `rarely`). A row exists only while the chief has a slot, a
rating, or both. No row means unassigned and not rated. It is deleted with the event, the chief, or
(for the slot link only) the slot.

`Responsibility` has a unique name and a description. `ResponsibilityAssignment` links it to a chief and
is deleted with either side. Only chiefs rated R5 or R4 can be assigned; the server checks this on every
save, and lowering a chief below R4 removes their assignments.

`StockMessage` is a title and a body of at most 250 characters, shared by every leader.

`PasswordResetToken` holds the SHA-256 hash of a one-time reset link, its owner, and its expiry. There is at
most one per leader, and the link itself exists only in the email.

`SmtpSettings` stores the mail host, port, username, encrypted password, from name, and from
address. Admin only.

## Rules carried over from the wireframes

- Time is stored and shown as 24-hour UTC. Preferences never change this.
- A chief with an account type of farm must have a linked main chief.
- Removing a chief deletes it for good, with its notes and event assignments. Board 2e says so
  explicitly. Linked farm accounts are kept and unlinked.
- Authorization is enforced on the server. Hiding a page in the UI is a convenience, not the gate.
  The two admin pages must reject non-admin requests at the route level.
