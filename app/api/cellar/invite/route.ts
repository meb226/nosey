import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { newInvite } from '@/lib/cellars'
import { googleEnabled, originOf } from '@/lib/google'
import { checkRate } from '@/lib/rateLimit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 })
  if (!googleEnabled()) return NextResponse.json({ error: 'needs Google sign-in' }, { status: 400 })
  // Each one lets a new person sign in, so they are rationed like asking a friend.
  if (!(await checkRate(user.id, 'friend')).ok) {
    return NextResponse.json({ error: 'slow down a moment' }, { status: 429 })
  }
  return NextResponse.json({
    url: `${originOf(req)}/join/${await newInvite(user.groupId, user.id)}`,
  })
}
