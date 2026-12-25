import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { rewardFor } from '@/lib/game'
import { getTastings } from '@/lib/queries'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Only ever looks at your own notes, so another cellar's bottle is simply not found. */
export async function GET(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 })

  const bottleId = new URL(req.url).searchParams.get('bottle') ?? ''
  const reward = rewardFor(await getTastings(user.id), bottleId)
  if (!reward) return NextResponse.json({ error: 'no such note' }, { status: 404 })
  return NextResponse.json(reward)
}
