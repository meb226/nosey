import 'server-only'
import { del } from '@vercel/blob'
import { after } from 'next/server'
import { sql, transaction } from './db'
import { ownBlobPath } from './photos'
import type { Bottle } from './types'

type Details = Omit<Bottle, 'id' | 'session_id' | 'position' | 'label_photo_url'>

/**
 * Corrects a wine. If that changes which wine it is, what was written about it
 * no longer holds. Explanations are marked for rewriting rather than deleted, so
 * the old one still shows, and still counts, if a new one cannot be written.
 */
export async function updateBottle(bottleId: string, groupId: string, d: Details) {
  await transaction([
    sql`
      with old as (
        select b.* from bottles b join sessions s on s.id = b.session_id
        where b.id = ${bottleId} and s.group_id = ${groupId}
      ), renamed as (
        select id, session_id from old
        where (producer, wine, grape, region, country, vintage, abv) is distinct from
              (${d.producer}::text, ${d.wine}::text, ${d.grape}::text, ${d.region}::text,
               ${d.country}::text, ${d.vintage}::integer, ${d.abv}::numeric(4,2))
      ), stale as (
        update explanations set body = body - 'pages'
        where bottle_id in (select id from renamed)
      )
      delete from flight_notes where session_id in (select session_id from renamed)
    `,
    sql`
      update bottles b set
        producer = ${d.producer}, wine = ${d.wine}, grape = ${d.grape}, region = ${d.region},
        country = ${d.country}, vintage = ${d.vintage}, abv = ${d.abv}, price = ${d.price},
        retailer = ${d.retailer}
      from sessions s
      where b.id = ${bottleId} and s.id = b.session_id and s.group_id = ${groupId}
    `,
  ])
}

/** Everyone but you who has written this wine up. Their note is not yours to delete. */
export async function otherWriters(bottleId: string, userId: string): Promise<string[]> {
  const rows = (await sql`
    select u.display_name from notes n join users u on u.id = n.user_id
    where n.bottle_id = ${bottleId} and n.user_id <> ${userId}
    order by u.display_name
  `) as { display_name: string }[]
  return rows.map((r) => r.display_name)
}

/**
 * Deletes a wine for good, with your note, its explanation and its photo. The
 * session goes too once it is empty. False if someone else has written it up or
 * it is already gone.
 *
 * The lock comes first and on its own, so a housemate saving a note at the same
 * moment either gets in before the check or finds the wine gone. It cannot be
 * lost in between.
 */
export async function deleteBottle(bottleId: string, userId: string, groupId: string) {
  const [, rows] = (await transaction([
    sql`
      select 1 from bottles b join sessions s on s.id = b.session_id
      where b.id = ${bottleId} and s.group_id = ${groupId}
      for update
    `,
    sql`
      with gone as (
        delete from bottles b using sessions s
        where b.id = ${bottleId} and s.id = b.session_id and s.group_id = ${groupId}
          and not exists (
            select 1 from notes n where n.bottle_id = b.id and n.user_id <> ${userId}
          )
        returning b.session_id, b.label_photo_url
      ), side_by_side as (
        -- It compared this wine with the others, so it no longer holds.
        delete from flight_notes where session_id in (select session_id from gone)
      ), emptied as (
        delete from sessions s
        where s.id in (select session_id from gone)
          and not exists (
            select 1 from bottles b where b.session_id = s.id and b.id <> ${bottleId}
          )
      )
      select label_photo_url,
             exists (
               select 1 from bottles b
               where b.label_photo_url = gone.label_photo_url and b.id <> ${bottleId}
             ) as photo_in_use
      from gone
    `,
  ])) as [unknown, { label_photo_url: string | null; photo_in_use: boolean }[]]

  if (!rows[0]) return false
  const photo = ownBlobPath(rows[0].label_photo_url, groupId)
  // The wine is gone either way, so nobody waits on this: the store retries for
  // minutes when it is down. A photo left behind is picked up by blob:sweep.
  if (photo && !rows[0].photo_in_use) {
    after(() =>
      del(photo, { abortSignal: AbortSignal.timeout(20_000) }).catch((e) =>
        console.error('label photo not deleted', e),
      ),
    )
  }
  return true
}
