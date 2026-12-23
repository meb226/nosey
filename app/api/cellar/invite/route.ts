import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { inviteCodeFor } from '@/lib/cellars'
import { googleEnabled, originOf } from '@/lib/google'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 })
  if (!googleEnabled()) return NextResponse.json({ error: 'needs Google sign-in' }, { status: 400 })
  return NextResponse.json({
    url: `${originOf(req)}/join/${await inviteCodeFor(user.groupId)}`,
  })
}
