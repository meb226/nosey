import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { addToCellar, ensureCellar, findInvite, HOUSE_ID } from './cellars'
import { sql } from './db'
import {
  blockedEmails,
  emailAllowed,
  googleEnabled,
  isBlocked,
  newAttempt,
  type Attempt,
  type GoogleIdentity,
} from './google'
import type { SessionUser } from './types'

const COOKIE = 'nosey_user'
const ATTEMPT_COOKIE = 'nosey_oauth'
const PENDING_COOKIE = 'nosey_pending'

/** Long enough to find a Google password, short enough not to linger. */
const BRIEF = 60 * 10

/**
 * One year. Nobody should re-authenticate mid-session; tastings are weeks
 * apart, and an installed iOS PWA has its own storage partition separate from
 * Safari, so each device signs in exactly once.
 */
const MAX_AGE = 60 * 60 * 24 * 365

/**
 * TextEncoder returns Uint8Array<ArrayBufferLike>, which under strict TS does
 * not satisfy WebCrypto's BufferSource (it could in principle be backed by a
 * SharedArrayBuffer). It never is here.
 */
function bytes(s: string): BufferSource {
  return new TextEncoder().encode(s) as BufferSource
}

function secret(): BufferSource {
  const s = process.env.NOSEY_COOKIE_SECRET
  if (!s) throw new Error('NOSEY_COOKIE_SECRET is not set. See .env.local.example.')
  return bytes(s)
}

export async function sign(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    secret(),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = await crypto.subtle.sign('HMAC', key, bytes(value))
  return Buffer.from(mac).toString('base64url')
}

/** Constant-time compare, so a bad cookie cannot be brute-forced byte by byte. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export function checkPassphrase(input: string): boolean {
  const expected = process.env.NOSEY_PASSPHRASE
  if (!expected) throw new Error('NOSEY_PASSPHRASE is not set. See .env.local.example.')
  return safeEqual(input, expected)
}

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  // Lax, not strict: the return trip from Google is a cross-site navigation.
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
})

/** Signed, expiring JSON. The cookie's own name is signed in, so one cannot pass as another. */
export async function setSealed(name: string, value: object): Promise<void> {
  const body = Buffer.from(
    JSON.stringify({ value, exp: Date.now() + BRIEF * 1000 }),
  ).toString('base64url')
  const mac = await sign(`${name}:${body}`)
  ;(await cookies()).set(name, `${body}.${mac}`, cookieOptions(BRIEF))
}

export async function readSealed<T>(name: string): Promise<T | null> {
  const [body, mac] = ((await cookies()).get(name)?.value ?? '').split('.')
  if (!body || !mac || !safeEqual(await sign(`${name}:${body}`), mac)) return null
  const { value, exp } = JSON.parse(Buffer.from(body, 'base64url').toString())
  return exp > Date.now() ? (value as T) : null
}

/**
 * Google sessions are marked. Once Google is on, an unmarked cookie from the
 * passphrase days no longer counts: it only proves someone typed a name.
 */
async function setSession(id: string, google: boolean): Promise<void> {
  const value = google ? `g:${id}` : id
  ;(await cookies()).set(COOKIE, `${value}.${await sign(value)}`, cookieOptions(MAX_AGE))
}

// ---------------------------------------------------------------- google

export async function startAttempt(from: { invite?: string }): Promise<Attempt> {
  const attempt = { ...newAttempt(), ...from }
  await setSealed(ATTEMPT_COOKIE, attempt)
  return attempt
}

/** Single use: read it and drop it. */
export async function finishAttempt(): Promise<Attempt | null> {
  const attempt = await readSealed<Attempt>(ATTEMPT_COOKIE)
  ;(await cookies()).delete(ATTEMPT_COOKIE)
  return attempt
}

/** Somebody here has added this address and is waiting for them. */
async function askedFor(email: string): Promise<boolean> {
  const rows = (await sql`
    select 1 from friend_requests r join users u on u.id = r.from_user
    where r.to_email = ${email} and not coalesce(u.email = any(${blockedEmails()}::text[]), false)
    limit 1
  `) as unknown[]
  return rows.length > 0
}

async function letIn(userId: string): Promise<void> {
  await sql`insert into guests (user_id) values (${userId}) on conflict do nothing`
}

/** Whether somebody with no account may make one. */
async function mayStart(email: string, invite?: string): Promise<boolean> {
  if (isBlocked(email)) return false
  return emailAllowed(email) || (await askedFor(email)) || !!(invite && (await findInvite(invite)))
}

type Known = { id: string; guest: boolean; external_id: string }

/** Whoever already signs in with this address, by either route. */
async function knownByEmail(email: string): Promise<Known | undefined> {
  const [known] = (await sql`
    select u.id, u.external_id, exists (select 1 from guests where user_id = u.id) as guest
    from users u where u.email = ${email} and u.external_id is not null
  `) as Known[]
  return known
}

async function stillWelcome(known: Known, email: string): Promise<boolean> {
  if (isBlocked(email)) return false
  return known.guest || emailAllowed(email) || (await askedFor(email))
}

/** Signs in someone with an account. False if they have since been taken off the list. */
async function enter(known: Known, email: string): Promise<boolean> {
  if (!(await stillWelcome(known, email))) return false
  if (!known.guest && !emailAllowed(email)) await letIn(known.id)
  // Their email can change at Google. Left alone if somebody else here has the new one.
  await sql`
    update users set email = ${email}
    where id = ${known.id} and not exists (select 1 from users where email = ${email})
  `
  await ensureCellar(known.id)
  await setSession(known.id, true)
  return true
}

/** Hold who they are in a short-lived cookie while the home screen asks their name. */
async function startNew(who: Pending): Promise<boolean> {
  if (!(await mayStart(who.email, who.invite))) return false
  ;(await cookies()).delete(COOKIE)
  await setSealed(PENDING_COOKIE, who)
  return true
}

/**
 * 'denied' if nobody has let them in. 'usecode' if the address already belongs
 * to somebody here and Google cannot say it is still theirs: a code can.
 */
export async function signInWithGoogle(
  who: GoogleIdentity,
  invite?: string,
): Promise<'ok' | 'denied' | 'usecode'> {
  const externalId = `google:${who.sub}`
  // Matched on Google's permanent id. The email is refreshed because it can change.
  const [known] = (await sql`
    select u.id, u.external_id, exists (select 1 from guests where user_id = u.id) as guest
    from users u where u.external_id = ${externalId}
  `) as Known[]
  if (known) return (await enter(known, who.email)) ? 'ok' : 'denied'

  const same = await knownByEmail(who.email)
  if (same) {
    if (!(await stillWelcome(same, who.email))) return 'denied'
    if (!who.hosted || !same.external_id.startsWith('email:')) return 'usecode'
    // They started with a code and now use Google. Same person, same notes; codes still work.
    await sql`update users set external_id = ${externalId} where id = ${same.id}`
    return (await enter(same, who.email)) ? 'ok' : 'denied'
  }
  return (await startNew({ externalId, email: who.email, name: who.name, invite })) ? 'ok' : 'denied'
}

/** Whether a code is worth sending: would it get them in? */
export async function mayEnter(email: string, invite?: string): Promise<boolean> {
  const known = await knownByEmail(email)
  return known ? stillWelcome(known, email) : mayStart(email, invite)
}

/** Call only once they have shown the code sent to this address. */
export async function signInWithEmail(email: string, invite?: string): Promise<boolean> {
  const known = await knownByEmail(email)
  return known
    ? enter(known, email)
    : startNew({ externalId: `email:${email}`, email, name: '', invite })
}

/** Someone who has shown who they are and has no account yet. `invite` is the link they came by. */
export type Pending = { externalId: string; email: string; name: string; invite?: string }

export async function pendingIdentity(): Promise<Pending | null> {
  if (!googleEnabled()) return null
  const who = await readSealed<Pending>(PENDING_COOKIE)
  if (!who?.externalId || !(await mayStart(who.email, who.invite))) return null
  return { ...who, invite: who.invite && (await findInvite(who.invite)) ? who.invite : undefined }
}

/**
 * Names from the passphrase days that this sign-in may take over. The first
 * person to connect gets to pick freely. After that a name in the house only
 * goes to someone holding the house's invite link, or a friend with their own
 * cellar could tap somebody else's name and read everything in it.
 */
export async function claimableProfiles(
  invitedTo?: string,
): Promise<{ id: string; display_name: string; notes: number }[]> {
  return (await sql`
    select u.id, u.display_name, count(n.id)::int as notes
    from users u
    join memberships m on m.user_id = u.id and m.group_id = ${HOUSE_ID}
    left join notes n on n.user_id = u.id
    where u.external_id is null
      and (
        ${invitedTo === HOUSE_ID}
        or (${invitedTo === undefined} and not exists (
          select 1 from memberships m2 join users u2 on u2.id = m2.user_id
          where m2.group_id = ${HOUSE_ID} and u2.external_id is not null
        ))
      )
    group by u.id
    order by notes desc, u.display_name
  `) as { id: string; display_name: string; notes: number }[]
}

/** False if that name is not theirs to take. */
export async function claimProfile(
  who: Pending,
  pick: { userId: string } | { name: string },
  invitedTo?: string,
): Promise<boolean> {
  const { externalId } = who
  let id: string | undefined

  if ('userId' in pick) {
    const allowed = await claimableProfiles(invitedTo)
    if (!allowed.some((p) => p.id === pick.userId)) return false
    const rows = (await sql`
      update users set external_id = ${externalId}, email = ${who.email}
      where id = ${pick.userId} and external_id is null
        and not exists (select 1 from users where external_id = ${externalId} or email = ${who.email})
      returning id
    `) as { id: string }[]
    id = rows[0]?.id
  } else {
    const rows = (await sql`
      insert into users (external_id, email, display_name)
      select ${externalId}, ${who.email}, ${pick.name}
      -- Signing up by Google and by code at the same moment must not make two.
      where not exists (
        select 1 from users where email = ${who.email} and external_id is distinct from ${externalId}
      )
      on conflict (external_id) do update set email = excluded.email
      returning id
    `) as { id: string }[]
    id = rows[0]?.id
    // Joining comes first, so ensureCellar sees they already have one.
    if (id && invitedTo && !(await inAnyCellar(id))) await addToCellar(invitedTo, id)
  }
  if (!id) return false

  if (!emailAllowed(who.email)) await letIn(id)
  await ensureCellar(id)
  await setSession(id, true)
  ;(await cookies()).delete(PENDING_COOKIE)
  return true
}

async function inAnyCellar(userId: string): Promise<boolean> {
  const rows = (await sql`
    select 1 from memberships where user_id = ${userId} limit 1
  `) as unknown[]
  return rows.length > 0
}

// ------------------------------------------------------------ passphrase

/**
 * The fallback for when Google is not configured. Anyone holding the shared
 * passphrase can claim any name here, which is why Google replaces it rather
 * than sitting next to it.
 */
export async function signIn(displayName: string): Promise<SessionUser> {
  const name = displayName.trim()

  const found = (await sql`
    select id from users where lower(display_name) = lower(${name}) limit 1
  `) as { id: string }[]

  const id =
    found[0]?.id ??
    (
      (await sql`
        insert into users (display_name) values (${name}) returning id
      `) as { id: string }[]
    )[0].id

  await addToCellar(HOUSE_ID, id)
  await setSession(id, false)

  const signedIn = await findUser(id)
  if (!signedIn) throw new Error('signed in but could not read the user back')
  return signedIn.user
}

async function findUser(id: string): Promise<{ user: SessionUser; guest: boolean } | null> {
  const rows = (await sql`
    select u.id, u.display_name, u.email, g.id as group_id, g.name as group_name,
           exists (select 1 from guests where user_id = u.id) as guest
    from users u
    join memberships m on m.user_id = u.id
    join groups g on g.id = m.group_id
    where u.id = ${id}
    order by m.joined_at
    limit 1
  `) as {
    id: string
    display_name: string
    email: string | null
    group_id: string
    group_name: string
    guest: boolean
  }[]

  const r = rows[0]
  return r
    ? {
        user: {
          id: r.id,
          displayName: r.display_name,
          email: r.email,
          groupId: r.group_id,
          groupName: r.group_name,
        },
        guest: r.guest,
      }
    : null
}

/**
 * The signed-in person, or null. Wrapped in React's cache so the several
 * server components that need it in one render share a single query.
 */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const raw = (await cookies()).get(COOKIE)?.value
  if (!raw) return null

  const dot = raw.lastIndexOf('.')
  if (dot < 1) return null

  const value = raw.slice(0, dot)
  const mac = raw.slice(dot + 1)
  if (!safeEqual(await sign(value), mac)) return null

  const google = value.startsWith('g:')
  if (google !== googleEnabled()) return null

  const found = await findUser(google ? value.slice(2) : value)
  if (!found) return null
  const { user, guest } = found
  // Checked every time, so blocking an email or taking it off the list takes effect at once
  // rather than when a year-long cookie runs out.
  if (google && (isBlocked(user.email) || !(guest || emailAllowed(user.email)))) return null
  return user
})

export async function signOut(): Promise<void> {
  const jar = await cookies()
  jar.delete(COOKIE)
  jar.delete(PENDING_COOKIE)
}
