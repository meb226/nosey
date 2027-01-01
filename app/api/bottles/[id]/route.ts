import { NextResponse } from 'next/server'
import { z } from 'zod'
import { currentUser } from '@/lib/auth'
import { deleteBottle, otherWriters, updateBottle } from '@/lib/bottles'
import { otherMembers } from '@/lib/cellars'
import { UUID } from '@/lib/friends'
import { lossFor } from '@/lib/game'
import { getTastings, groupForBottle, nameList } from '@/lib/queries'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ id: string }> }

/** The signed-in person and the wine, or the refusal to send back. */
async function check({ params }: Params) {
  const user = await currentUser()
  if (!user) return { no: NextResponse.json({ error: 'not signed in' }, { status: 401 }) }
  const { id } = await params
  if (!UUID.test(id) || (await groupForBottle(id)) !== user.groupId) {
    return { no: NextResponse.json({ error: 'no such wine' }, { status: 404 }) }
  }
  return { user, id: id.toLowerCase() }
}

/** What deleting it would mean, to show before they say yes. */
export async function GET(_: Request, ctx: Params) {
  const { no, user, id } = await check(ctx)
  if (no) return no
  const [writers, housemates, tastings] = await Promise.all([
    otherWriters(id, user.id),
    otherMembers(user.groupId, user.id),
    getTastings(user.id),
  ])
  return NextResponse.json({
    writtenBy: nameList(writers),
    sharedWith: nameList(housemates),
    loss: lossFor(tastings, id),
  })
}

const line = z.string().trim().min(1).max(300).nullable()

const Details = z.object({
  producer: line,
  wine: line,
  grape: line,
  region: line,
  country: line,
  retailer: line,
  vintage: z.number().int().min(1700).max(2100).nullable(),
  abv: z.number().min(0).lt(100).nullable(),
  price: z.number().min(0).lt(1_000_000).nullable(),
})

/** Corrects what the label says. Anyone in the cellar can, as anyone could have added it. */
export async function PATCH(req: Request, ctx: Params) {
  const { no, user, id } = await check(ctx)
  if (no) return no
  const read = Details.safeParse(await req.json().catch(() => null))
  if (!read.success) return NextResponse.json({ error: 'not a wine' }, { status: 400 })
  await updateBottle(id, user.groupId, read.data)
  return NextResponse.json({ ok: true })
}

export async function DELETE(_: Request, ctx: Params) {
  const { no, user, id } = await check(ctx)
  if (no) return no
  if (await deleteBottle(id, user.id, user.groupId)) return NextResponse.json({ ok: true })
  const writtenBy = nameList(await otherWriters(id, user.id))
  return writtenBy
    ? NextResponse.json({ writtenBy }, { status: 409 })
    : NextResponse.json({ error: 'no such wine' }, { status: 404 })
}
