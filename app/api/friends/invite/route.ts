import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { newFriendInvite } from '@/lib/friends'
import { googleEnabled, originOf } from '@/lib/google'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 })
  if (!googleEnabled()) return NextResponse.json({ error: 'needs Google sign-in' }, { status: 400 })
  return NextResponse.json({ url: `${originOf(req)}/friend/${await newFriendInvite(user.id)}` })
}
