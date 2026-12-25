import 'server-only'
import { isInviteCode, newCode } from './cellars'
import { sql } from './db'
import { photoUrl } from './photos'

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

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export async function newFriendInvite(userId: string): Promise<string> {
  const code = newCode()
  await sql`delete from friend_invites where created_at < now() - interval '14 days'`
  await sql`insert into friend_invites (code, user_id) values (${code}, ${userId})`
  return code
}

/** Who sent a link, or null once it is used or two weeks old. */
export async function findFriendInvite(code: string): Promise<Friend | null> {
  if (!isInviteCode(code)) return null
  const rows = (await sql`
    select u.id, u.display_name from friend_invites i join users u on u.id = i.user_id
    where i.code = ${code} and i.created_at > now() - interval '14 days'
  `) as Friend[]
  return rows[0] ?? null
}

/** Uses the link up and makes the pair in one statement, so it works exactly once. */
export async function acceptFriend(code: string, userId: string): Promise<string | null> {
  if (!isInviteCode(code)) return null
  const rows = (await sql`
    with used as (
      delete from friend_invites
      where code = ${code} and user_id <> ${userId} and created_at > now() - interval '14 days'
      returning user_id
    ), made as (
      insert into friendships (user_a, user_b)
      select least(user_id, ${userId}::uuid), greatest(user_id, ${userId}::uuid) from used
      on conflict do nothing
    )
    select user_id from used
  `) as { user_id: string }[]
  return rows[0]?.user_id ?? null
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
