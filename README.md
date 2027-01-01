# Nosey

A tasting log for two people learning wine, that explains what you just drank
*after* you've written down what you noticed.

Not a blind tasting app. You look at the label, you know it's a Chablis. The
rule is about **ordering, not concealment**: write your note first, get the
explanation second. Reading descriptors before you taste turns learning into
memorization, and that's the failure this exists to prevent.

**No explanation renders until that person has submitted their own note for
that bottle.** It unlocks per-person, on their own submission — no waiting on
the other taster, no gate, no 403. If she hasn't written hers yet, the screen
shows a quiet "hold off talking about it" line. That's the whole enforcement
mechanism. Etiquette, not architecture.

Structure gets compared with what is usual for that kind of wine. Flavors never
get graded.

**Points and badges only go up**, unless you delete or correct the wine they came from. You earn points for writing a wine up, for
ratings that land in or near the usual range, and for flavor words (for writing
them, not for which). A miss is never mentioned. Nothing rewards drinking more or
more often: no streaks, no daily goals. One rating per wine can be the "sure thing",
worth double if it lands. Nosey gets a new outfit at each level. It is all worked out in `lib/game.ts` from
notes already saved.

**Each country stamps your passport** the first time you write up a wine from there,
and some have a film, a few seconds long, on a page of its own behind the stamps. It
plays when you turn to it, and again when you tap it. One more film covers everywhere else. One per country, never for a number of wines. To add
a film, draw it in `components/films/`, move it in `app/films.css`, list it in
`lib/films.ts`, add it to `components/Film.tsx` and give its stamp a picture in
`components/Stamp.tsx`.

**One bottle at a time is the normal case.** A second bottle is optional, and
adding one is what turns on the comparison: the "what are you comparing" field
on the way in, and the flight note once you have written every bottle.

## Stack

- Next.js 16 App Router on Vercel
- Neon Postgres via the Vercel Marketplace (`@neondatabase/serverless`)
- `claude-sonnet-5-6` for explanations, label OCR, and looking up wines online
  (Claude's own web search, so there is no extra key)
- Vercel Blob for label photos, in a **private** store: photos are served through
  the app, only to the cellar they belong to and that person's friends
- Google sign-in for people somebody here has added, held in a signed cookie
- Installable PWA, **iPhone only** — Safari/WebKit is the entire test surface

`@vercel/postgres` and `@vercel/kv` are sunset. Do not use them.

## Groups

Everything is scoped to a **group** — the people who taste together. That is
the unit because the one rule only means anything among people drinking the
same bottles at the same table: your cellar, your session numbering and the
hold-off line are all per group.

Each new person gets a private group of their own (its id is their user id).
"Share this cellar" at the bottom of the cellar makes a link, `/join/<code>`,
and that link is the only way to add wines to someone else's. Each link works for one
person, and lets them sign in if they are new. Someone who already has wines cannot join another
cellar, because nothing merges two yet.

**Friends** are the lighter option, and the usual one: two people with their own
cellars who can look at each other's. You add someone by the email
they sign in with, and they say yes on their own Friends page. Requests wait until
they are answered, even for someone who has not signed in yet, and nothing is
emailed. Asking for an address nobody uses looks the same as asking for a real
one. Only while Google sign-in is on. A friend sees the wines you wrote up (label,
score, favorite, takeaway) and your level and points, never your ratings, price or
email, and never the notes of someone you share a cellar with. If they have the
same wine and have not written it up, your opinion is held back until they do.
Either person can end it. `lib/friends.ts` holds all of it.

"The house" is the original shared group from the passphrase days.

## Changing and deleting a wine

Your note is on the wine's page, with "Edit note" for the words, score, favorite and the
rest. Ratings cannot be changed: by then you have read where they usually land.

"Fix the wine" corrects the details. If that changes which wine it is, its explanations
are rewritten the next time they are opened, which costs the same as a new one and can
move the points it earned. The old one stays if the rewrite fails.

"Delete wines" in the cellar removes the wine, your note, its explanation and photo, the
points it earned, and the session once it is empty. There is no undo. In a shared cellar a
wine someone else has written up cannot be deleted, because that would take their note
too. `lib/bottles.ts`.

## Signing in

"Continue with Google". You get in if any of these is true:

- your email is in `NOSEY_ALLOWED_EMAILS`, which is always let in
- someone here has added your email as a friend
- someone here sent you a link to share their cellar

The last two make you a guest for good, even if you say no or stop being friends, so
people can bring in their own friends. Cancelling a request before they sign in takes it
back. To keep someone out, put their email in `NOSEY_BLOCKED_EMAILS` and redeploy.
That signs them out at once, and nobody they have asked gets in on their word.

It turns on when `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and that list are all
set; until then the shared passphrase still works. Once it is on, the
passphrase and any cookie it issued stop counting.

The first Google account to sign in is offered the names from the passphrase
days. After one is connected, the rest are only offered to someone who arrives
by the house's invite link. Taking an email off the allowed list and
redeploying signs that person out unless they are also a guest.

**Codes by email** are for people without a Google account, and only show once
`EMAIL_USER` and `EMAIL_PASSWORD` are set. The same people get in: a code is only sent
to an address that would be, and the screen says the same thing either way. For Gmail,
turn on 2-Step Verification and make an app password at
`myaccount.google.com/apppasswords`. Any other SMTP provider works with `EMAIL_HOST`,
`EMAIL_PORT` (465 if blank) and `EMAIL_FROM`.

A code works once, for 10 minutes, for 5 tries, in the browser that asked. An address can be sent 5 an
hour and 10 a day. Someone who uses both ways with the same address has one account.
The exception is a Google account on an address Google does not run, such as Yahoo: if
that address already signed up by code, they are told to use a code, because Google
cannot say whose mailbox it is now. `lib/emailCode.ts` and `lib/email.ts`.

## What Claude costs

Every call is priced from the usage it reports and added up in `claude_spend`. Once the
last 24 hours reach `NOSEY_DAILY_DOLLARS` (5 if unset) across everyone, new labels,
lookups and write-ups stop until it drops back under. Everything else keeps working. The
prices are in `lib/spend.ts` and go with `MODEL` in `lib/anthropic.ts`: change both.
A spending limit in the Claude Console is still worth having behind it.

In Google Cloud the OAuth client is a "Web application", and its authorised
redirect URI is `https://<your address>/api/auth/google/callback`. Add
`http://localhost:3000/api/auth/google/callback` for local work. Previews are
sent to their branch's stable address first, so register that one, not the
per-deployment one.

## Setup

```bash
npm install
cp .env.local.example .env.local   # then fill it in
npm run db:push                    # applies db/schema.sql; live deploys do this themselves
npm run dev
```

Already have a database on the two-person schema?

```bash
npm run db:migrate -- 001
```

It backfills a user per distinct taster name, puts every session in the default
group, and re-keys the three taster-keyed tables. Safe to re-run.

**Rehearse it on a Neon branch before running it on real notes.** It drops
columns, and nothing in the repo tests it against data shaped like yours —
branching is instant and free, so there is no reason not to.

## The home-screen icon

Drop a logo at `assets/logo.svg` (or `.png`) and run:

```bash
npm run icons
```

It writes `app/apple-icon.png`, `app/icon.png` and the manifest sizes under
`public/`. Pass a path to use a file somewhere else: `npm run icons -- ~/logo.svg`.

Three iOS facts the script exists to handle, all of which bite silently:

- **The apple icon must be opaque.** iOS composites transparency onto black, so
  a transparent logo lands on the home screen in a black box. Every output is
  flattened onto the ground colour.
- **Do not pre-round the corners.** iOS applies its own superellipse mask. A
  logo that already has rounded corners gets rounded twice and reads as inset
  and slightly wrong. Supply a full-bleed square.
- **iOS uses `apple-icon.png` for the home screen, not the manifest icons.** The
  manifest entries are for Android and desktop. Both get generated. Android's
  maskable icon carries extra padding because the launcher crops it to a circle.

The current icon is built from `assets/logo.png`. With no logo in `assets/`,
the script falls back to a drawn glass.

## Orphaned label photos

The upload fires the moment you photograph a label, but the session is not
created until you press Start tasting — so an abandoned form leaves its photos
in the blob store with nothing pointing at them. Deleting a wine in the app takes
its photo along, but if that one step fails the photo is left for the sweep.

```bash
npm run blob:sweep              # list what would go, delete nothing
npm run blob:sweep -- --delete  # actually delete
```

Dry run is the default. Photos younger than 24 hours are skipped whatever the
database says, so a sweep cannot delete a label somebody is still typing under
(`--min-age=<hours>` to change that).

## Installing on a phone

iOS has no install prompt — Safari doesn't implement `beforeinstallprompt`, so
there is deliberately no install-prompt component. Share → Add to Home Screen,
by hand, once per phone. An installed iOS PWA has its own storage partition
separate from Safari, so expect to sign in again inside the installed app.

## iOS constraints worth not relearning

These are load-bearing, not preferences:

- **Text inputs are 16px minimum.** Below that Safari zooms the viewport on
  focus and never zooms back. Enforced in `app/globals.css`; don't override it.
- `100dvh`, never `100vh`.
- No hover states. `-webkit-tap-highlight-color: transparent` plus an explicit
  `:active`.
- `viewport-fit=cover` and `env(safe-area-inset-bottom)` — the taste screen's
  save button sits where the home indicator is.
- Pull-to-refresh fires in standalone and will reload mid-session. Notes are
  written per bottle on completion, and the taste screen resumes at the first
  bottle you haven't written, so a reload costs nothing.
- Screen Wake Lock is Safari 18.4+ and home-screen web apps only. It's a no-op
  in the browser, which is why `lib/useWakeLock.ts` feature-checks rather than
  wrapping a missing API in a try/catch.
- `/session/*` and `/cellar` are never served stale. Worth knowing before you
  try to "fix" this: Next **overrides Cache-Control on dynamically rendered App
  Router responses**, so neither a `headers()` rule in `next.config.mjs` nor a
  `middleware.ts` can set `no-store` on them — both were tried and measured, and
  a probe header proved middleware runs while its Cache-Control is discarded.
  What every one of these routes actually returns is `no-cache, must-revalidate`,
  from `export const dynamic = 'force-dynamic'`. That satisfies the intent (the
  browser always revalidates, the server always re-renders); it is not the
  literal `no-store` MIK-33 asks for. The gap only matters on a shared machine,
  which two phones are not.

## Layout

```
app/
  page.tsx                    sign in, or home — counts, recent, cellar
  session/new/                session setup, label photo, OCR prefill
  session/[id]/taste/         the accordion, one bottle at a time
  session/[id]/learn/         the explanation, gated per taster per bottle
  cellar/                     everything, searchable and filterable
  preview/                    dev-only: the taste screen with no database
  api/
    auth  notes  sessions  upload
    ocr                       label → structured fields (vision)
    explain                   per-bottle explanation
    flight                    the comparison, gated on all bottles
lib/
  axes.ts       what the taste screen asks, in order, with its two colours
  axisInfo.ts   what each axis means — definitions only, never a reference value
  auth.ts       who is signed in: signed cookies, connecting a cellar
  films.ts      the country films: which exist, what unlocks them, their sounds
  google.ts     the Google round trip, and the allowed and blocked lists
  emailCode.ts  sign-in codes by email; email.ts sends them
  spend.ts      the daily limit on what Claude costs
  db.ts         Neon client, lazily constructed
  queries.ts    the reads that drive every unlock
  types.ts      structure axes and row types
components/     TasteForm (the accordion), NewSessionForm (intake), …
design/         working files for the design canvas
db/schema.sql
```

## The taste screen

One folder open at a time. Picking a value collapses it and opens the next,
so a note is a guided pass rather than a wall of controls. Five options across
375px was the original layout and it did not survive contact with a phone.

The design rule underneath it: **a row is dark with white type; a surface you
type into is white with dark type.** Row state is a whole block of colour, not
a tint — nobody should have to judge a subtle difference two glasses in.

Each axis carries two colours in `lib/axes.ts`. `chip` is the saturated tile on
the folder header; `fill` is the lighter tint a selected option fills with. One
colour cannot do both: saturated enough to read on `#9900cc` is too dark to
carry near-black option text.

`lib/axisInfo.ts` defines each axis and how to perceive it, and deliberately
never names a grape, region or typical value. Defining an axis is teaching;
saying what a bottle should measure is the anchoring this app exists to
prevent.

`lib/db.ts` and `lib/anthropic.ts` import `server-only`, so a client component
that reaches for either fails the build rather than shipping a key.

## Schema notes

`blind` defaults false, and `blind_guess` / `blind_correct` stay null. Blind
mode is deferred, not deleted — those columns cost nothing now and can't be
retrofitted later without losing every session recorded before the change.

`UNIQUE (bottle_id, taster)` is what makes two people writing at once produce
two rows. The notes upsert keys on it, so editing your own note never touches
the other person's.

`explanations` and `flight_notes` are additive cache tables not in the original
spec: an explanation costs ~2 cents and is non-deterministic, so regenerating
on every page load would both cost more and quietly change what you were told
last time.

## Cost

~2 cents per explanation, ~$1/year at 50 sessions. No prompt caching, no batch,
no model routing — the model is picked on explanation quality alone.

The failure mode to watch for is an explanation that won't say "you both called
this medium acid and it isn't." The structure check returns a `verdict` enum
rather than prose specifically so that softening is structurally awkward.
