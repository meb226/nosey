import 'server-only'
import { sql } from './db'
import { photoUrl } from './photos'
import type { SessionUser } from './types'

/**
 * Friends can look at the wines each other has written up. They cannot add,
 * change or open anything, and somebody who shares a cellar with your friend
 * does not come along: only wines your friend wrote a note for are shown, and
 * only your friend's note.
 */

export type Friend = { id: string; display_name: string }

export type FriendWine = {
  bottle_id: string
  producer: string | null
  wine: string | null
  grape: string | null
  region: string | null
  vintage: number | null
  label_photo_url: string | null
  score: number | null
  favourite: boolean
  takeaway: string | null
  /** The viewer has this wine and has not written about it, so the opinion waits. */
  held: boolean
}

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type Asked = 'asked' | 'friends' | 'already' | 'self' | 'invalid'

/**
 * Asks whoever signs in with this email to be friends. The answer is the same
 * whether or not that person exists, so this cannot be used to find out who is
 * here. If they had already asked you, asking back is a yes.
 */
export async function askFriend(user: SessionUser, typed: unknown): Promise<Asked> {
  const email = typeof typed === 'string' ? typed.trim().toLowerCase() : ''
  if (email.length > 254 || !EMAIL.test(email)) return 'invalid'
  if (email === user.email) return 'self'

  const [them] = (await sql`
    select u.id,
           exists (
             select 1 from friendships
             where user_a = least(u.id, ${user.id}::uuid) and user_b = greatest(u.id, ${user.id}::uuid)
           ) as already
    from users u where u.email = ${email}
  `) as { id: string; already: boolean }[]
  if (them?.already) return 'already'
  if (them && (await acceptFriend(user, them.id))) return 'friends'

  await sql`
    insert into friend_requests (from_user, to_email) values (${user.id}, ${email})
    on conflict do nothing
  `
  return 'asked'
}

/** People waiting for your yes. */
export async function requestsFor(user: SessionUser): Promise<Friend[]> {
  return (await sql`
    select u.id, u.display_name
    from friend_requests r join users u on u.id = r.from_user
    where r.to_email = ${user.email}
    order by r.created_at
  `) as Friend[]
}

/** Emails you have asked that have not said yes. */
export async function requestsFrom(userId: string): Promise<string[]> {
  const rows = (await sql`
    select to_email from friend_requests where from_user = ${userId} order by created_at
  `) as { to_email: string }[]
  return rows.map((r) => r.to_email)
}

/** Works only on a request that is really waiting for you, and uses it up. */
export async function acceptFriend(user: SessionUser, fromId: unknown): Promise<boolean> {
  if (typeof fromId !== 'string' || !UUID.test(fromId)) return false
  const rows = (await sql`
    with used as (
      delete from friend_requests
      where from_user = ${fromId} and to_email = ${user.email}
      returning from_user
    ), mine as (
      -- If you had asked each other, that one is settled as well.
      delete from friend_requests r using used, users u
      where u.id = used.from_user and r.from_user = ${user.id} and r.to_email = u.email
    ), made as (
      insert into friendships (user_a, user_b)
      select least(from_user, ${user.id}::uuid), greatest(from_user, ${user.id}::uuid) from used
      on conflict do nothing
    )
    select from_user from used
  `) as unknown[]
  return rows.length > 0
}

export async function declineFriend(user: SessionUser, fromId: unknown): Promise<void> {
  if (typeof fromId !== 'string' || !UUID.test(fromId)) return
  await sql`delete from friend_requests where from_user = ${fromId} and to_email = ${user.email}`
}

export async function cancelRequest(userId: string, email: unknown): Promise<void> {
  if (typeof email !== 'string') return
  await sql`
    delete from friend_requests where from_user = ${userId} and to_email = ${email.toLowerCase()}
  `
}

export async function removeFriend(userId: string, friendId: unknown): Promise<void> {
  if (typeof friendId !== 'string' || !UUID.test(friendId)) return
  await sql`
    delete from friendships
    where user_a = least(${userId}::uuid, ${friendId}::uuid)
      and user_b = greatest(${userId}::uuid, ${friendId}::uuid)
  `
}

export async function getFriends(userId: string): Promise<Friend[]> {
  return (await sql`
    select u.id, u.display_name
    from friendships f
    join users u on u.id = case when f.user_a = ${userId} then f.user_b else f.user_a end
    where ${userId} in (f.user_a, f.user_b)
    order by lower(u.display_name)
  `) as Friend[]
}

/** The check every friend screen starts with. Null for a stranger or a bad id. */
export async function getFriend(userId: string, friendId: string): Promise<Friend | null> {
  if (!UUID.test(friendId)) return null
  return (await getFriends(userId)).find((f) => f.id === friendId) ?? null
}

/** Call getFriend first. Price, shop and ratings are left out on purpose. */
export async function getFriendWines(userId: string, friendId: string): Promise<FriendWine[]> {
  const rows = (await sql`
    select b.id as bottle_id, b.producer, b.wine, b.grape, b.region, b.vintage,
           b.label_photo_url, n.score, n.favourite, n.takeaway,
           exists (
             select 1
             from bottles mine
             join sessions s on s.id = mine.session_id
             join memberships m on m.group_id = s.group_id and m.user_id = ${userId}
             where lower(concat_ws(' ', mine.producer, mine.wine)) = lower(concat_ws(' ', b.producer, b.wine))
               and concat_ws(' ', b.producer, b.wine) <> ''
               and not exists (
                 select 1 from notes w where w.bottle_id = mine.id and w.user_id = ${userId}
               )
           ) as held
    from notes n
    join bottles b on b.id = n.bottle_id
    where n.user_id = ${friendId}
    order by n.created_at desc, n.id
  `) as FriendWine[]
  // Write yours first: a friend's verdict would anchor one you have not made.
  return rows.map((r) => (r.held ? { ...r, score: null, favourite: false, takeaway: null } : r))
}

/** True only for the label of a wine one of your friends has written up. */
export async function friendsPhoto(userId: string, group: string, id: string): Promise<boolean> {
  const rows = (await sql`
    select 1 from bottles b
    join notes n on n.bottle_id = b.id
    join friendships f on (f.user_a = ${userId} and f.user_b = n.user_id)
                       or (f.user_b = ${userId} and f.user_a = n.user_id)
    where b.label_photo_url = ${photoUrl(group, id)}
    limit 1
  `) as unknown[]
  return rows.length > 0
}
