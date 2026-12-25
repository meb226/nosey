import 'server-only'
import { sql } from './db'

/**
 * A cellar is a `groups` row. Every new person gets their own; an invite link
 * is the only way into somebody else's.
 */

/** The cellar from the passphrase days, which everyone back then shared. */
export const HOUSE_ID = '00000000-0000-0000-0000-000000000001'

/**
 * Long enough that a code cannot be guessed. It also shuts out the seed row's
 * code, which is the word "house" and is sitting in the schema.
 */
const STRONG_CODE = /^[A-Za-z0-9_-]{32}$/

export const isInviteCode = (code: unknown): code is string =>
  typeof code === 'string' && STRONG_CODE.test(code)

const newCode = () => Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString('base64url')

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

export type Invite = { groupId: string; members: string[] }

export async function findInvite(code: string): Promise<Invite | null> {
  if (!isInviteCode(code)) return null
  const rows = (await sql`
    select g.id, u.display_name
    from groups g
    left join memberships m on m.group_id = g.id
    left join users u on u.id = m.user_id
    where g.invite_code = ${code}
    order by m.joined_at
  `) as { id: string; display_name: string | null }[]
  if (!rows[0]) return null
  return {
    groupId: rows[0].id,
    members: rows.map((r) => r.display_name).filter((n): n is string => !!n),
  }
}

/** This cellar's code, replacing a guessable one the first time it is asked for. */
export async function inviteCodeFor(groupId: string): Promise<string> {
  const read = async () =>
    ((await sql`select invite_code from groups where id = ${groupId}`) as { invite_code: string }[])[0]
      .invite_code

  const current = await read()
  if (isInviteCode(current)) return current
  await sql`
    update groups set invite_code = ${newCode()}
    where id = ${groupId} and invite_code = ${current}
  `
  return read()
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

/** Everyone else in this cellar. */
/** Ids too, for looking up how each of them is getting on. */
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
