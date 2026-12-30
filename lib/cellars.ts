import 'server-only'
import { sql } from './db'
import { blockedEmails } from './google'

/**
 * A cellar is a `groups` row. Every new person gets their own; an invite link
 * is the only way into somebody else's.
 */

/** The cellar from the passphrase days, which everyone back then shared. */
export const HOUSE_ID = '00000000-0000-0000-0000-000000000001'

/**
 * Long enough that a code cannot be guessed.
 */
const STRONG_CODE = /^[A-Za-z0-9_-]{32}$/

export const isInviteCode = (code: unknown): code is string =>
  typeof code === 'string' && STRONG_CODE.test(code)

export const newCode = () => Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString('base64url')

/**
 * Give this person a cellar of their own unless they already have one. The
 * cellar takes the person's id, so running it twice cannot make two.
 */
export async function ensureCellar(userId: string): Promise<void> {
  await sql`
    insert into groups (id, name, invite_code)
    select u.id, u.display_name, ${newCode()} from users u
    where u.id = ${userId} and not exists (select 1 from memberships where user_id = u.id)
    on conflict (id) do nothing
  `
  await sql`
    insert into memberships (group_id, user_id)
    select g.id, ${userId} from groups g
    where g.id = ${userId} and not exists (select 1 from memberships where user_id = ${userId})
    on conflict do nothing
  `
}

export async function addToCellar(groupId: string, userId: string): Promise<void> {
  await sql`
    insert into memberships (group_id, user_id) values (${groupId}, ${userId})
    on conflict do nothing
  `
}

/** A link is good for one person, and lets them sign in if they are new. */
export async function newInvite(groupId: string, userId: string): Promise<string> {
  const code = newCode()
  await sql`
    insert into cellar_invites (code, group_id, created_by) values (${code}, ${groupId}, ${userId})
  `
  return code
}

export type Invite = { groupId: string; members: string[] }

/** Null once somebody has used it, or if whoever made it has been blocked. */
export async function findInvite(code: unknown): Promise<Invite | null> {
  if (!isInviteCode(code)) return null
  const rows = (await sql`
    select i.group_id, u.display_name
    from cellar_invites i
    join users maker on maker.id = i.created_by
    left join memberships m on m.group_id = i.group_id
    left join users u on u.id = m.user_id
    where i.code = ${code} and i.used_at is null
      and not coalesce(maker.email = any(${blockedEmails()}::text[]), false)
    order by m.joined_at
  `) as { group_id: string; display_name: string | null }[]
  if (!rows[0]) return null
  return {
    groupId: rows[0].group_id,
    members: rows.map((r) => r.display_name).filter((n): n is string => !!n),
  }
}

/** Whether a link, used or not, is to a cellar they are already in. */
export async function alreadyJoined(code: string, groupId: string): Promise<boolean> {
  const rows = (await sql`
    select 1 from cellar_invites where code = ${code} and group_id = ${groupId}
  `) as unknown[]
  return rows.length > 0
}

/**
 * Takes the link before doing `join`, so two people tapping at once cannot both
 * get in on it, and gives it back if that does not work out. 'gone' if it was
 * already taken.
 */
export async function withInvite(
  code: string,
  join: (groupId: string) => Promise<boolean>,
): Promise<boolean | 'gone'> {
  const [taken] = (await sql`
    update cellar_invites set used_at = now() where code = ${code} and used_at is null
    returning group_id
  `) as { group_id: string }[]
  if (!taken) return 'gone'

  let ok = false
  try {
    ok = await join(taken.group_id)
  } finally {
    if (!ok) await sql`update cellar_invites set used_at = null where code = ${code}`
  }
  return ok
}

export async function hasWines(groupId: string): Promise<boolean> {
  const rows = (await sql`
    select 1 from sessions where group_id = ${groupId} limit 1
  `) as unknown[]
  return rows.length > 0
}

/**
 * Swap an empty cellar for a shared one. False if there is anything in the old
 * one: leaving it would put those wines out of reach, and nothing merges yet.
 */
export async function moveToCellar(userId: string, from: string, to: string): Promise<boolean> {
  const rows = (await sql`
    with moved as (
      update memberships set group_id = ${to}, joined_at = now()
      where user_id = ${userId} and group_id = ${from}
        and not exists (select 1 from sessions where group_id = ${from})
      returning user_id
    )
    select user_id from moved
  `) as unknown[]
  return rows.length > 0
}

/** Everyone else in this cellar, with ids for looking up how they are getting on. */
export async function cellarMates(groupId: string, userId: string) {
  return (await sql`
    select u.id, u.display_name from memberships m join users u on u.id = m.user_id
    where m.group_id = ${groupId} and m.user_id <> ${userId}
    order by u.display_name
  `) as { id: string; display_name: string }[]
}

export async function otherMembers(groupId: string, userId: string): Promise<string[]> {
  const rows = (await sql`
    select u.display_name from memberships m join users u on u.id = m.user_id
    where m.group_id = ${groupId} and m.user_id <> ${userId}
    order by m.joined_at
  `) as { display_name: string }[]
  return rows.map((r) => r.display_name)
}
