import { NextResponse } from 'next/server'
import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { groupForBottle } from '@/lib/queries'
import { sql } from '@/lib/db'
import { RATED } from '@/lib/explanation'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * One bottle, written on completion rather than submit-all. Killing the tab
 * — or iOS pull-to-refresh firing mid-session — loses at most one bottle.
 *
 * UNIQUE (bottle_id, user_id) means two people submitting at the same instant
 * produce two rows. The upsert is on that key, so editing your own note
 * overwrites only your row and never touches anyone else's — and because the
 * key is an id rather than a typed name, nobody lands on your row by entering
 * your name.
 */
export async function POST(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 })

  const n = await req.json()
  if (typeof n?.bottle_id !== 'string') {
    return NextResponse.json({ error: 'bottle_id required' }, { status: 400 })
  }

  // A bottle id is a uuid, not a secret. Without this, anyone signed in could
  // write a note onto another group's bottle by guessing one.
  if ((await groupForBottle(n.bottle_id)) !== user.groupId) {
    return NextResponse.json({ error: 'no such bottle' }, { status: 404 })
  }

  // Only a rating they actually gave can be the one they are sure of.
  const sure = RATED.some((a) => a.key === n.sure && n[a.key]) ? n.sure : null

  const rows = (await sql`
    insert into notes (
      bottle_id, user_id, nose_intensity, sweetness, acidity, tannin, body,
      alcohol, finish, nose_words, palate_words, score, buy_again, drink_with,
      favourite, takeaway, sure
    ) values (
      ${n.bottle_id}, ${user.id}, ${n.nose_intensity ?? null}, ${n.sweetness ?? null},
      ${n.acidity ?? null}, ${n.tannin ?? null}, ${n.body ?? null},
      ${n.alcohol ?? null}, ${n.finish ?? null}, ${n.nose_words ?? []},
      ${n.palate_words ?? []}, ${n.score ?? null}, ${n.buy_again ?? null},
      ${n.drink_with ?? null}, ${n.favourite ?? false}, ${n.takeaway ?? null},
      ${sure}
    )
    on conflict (bottle_id, user_id) do update set
      nose_intensity = excluded.nose_intensity,
      sweetness      = excluded.sweetness,
      acidity        = excluded.acidity,
      tannin         = excluded.tannin,
      body           = excluded.body,
      alcohol        = excluded.alcohol,
      finish         = excluded.finish,
      nose_words     = excluded.nose_words,
      palate_words   = excluded.palate_words,
      score          = excluded.score,
      buy_again      = excluded.buy_again,
      drink_with     = excluded.drink_with,
      favourite      = excluded.favourite,
      takeaway       = excluded.takeaway,
      sure           = excluded.sure
    returning id
  `) as { id: string }[]

  return NextResponse.json({ id: rows[0].id })
}

const words = z.array(z.string().trim().min(1).max(300)).max(200)

const Opinion = z.object({
  bottle_id: z.uuid(),
  nose_words: words,
  palate_words: words,
  score: z.number().int().min(1).max(10).nullable(),
  buy_again: z.boolean().nullable(),
  drink_with: z.string().max(500).nullable(),
  favourite: z.boolean(),
  takeaway: z.string().max(5000).nullable(),
})

/**
 * Changing your mind later. Opinion only: the ratings have been compared with
 * what is usual by now, so they stay as first given. Only ever your own note,
 * and only one that exists.
 */
export async function PATCH(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 })

  const read = Opinion.safeParse(await req.json().catch(() => null))
  if (!read.success) return NextResponse.json({ error: 'not a note' }, { status: 400 })
  const n = read.data

  const rows = (await sql`
    update notes set
      nose_words = ${n.nose_words}, palate_words = ${n.palate_words}, score = ${n.score},
      buy_again = ${n.buy_again}, drink_with = ${n.drink_with},
      favourite = ${n.favourite}, takeaway = ${n.takeaway}
    from bottles b join sessions s on s.id = b.session_id
    where notes.bottle_id = ${n.bottle_id} and notes.user_id = ${user.id}
      and b.id = notes.bottle_id and s.group_id = ${user.groupId}
    returning notes.id
  `) as { id: string }[]
  return rows[0]
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: 'no such note' }, { status: 404 })
}
