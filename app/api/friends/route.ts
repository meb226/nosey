import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { acceptFriend, removeFriend } from '@/lib/friends'
import { googleEnabled } from '@/lib/google'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Say yes to a friend's link. */
export async function POST(req: Request) {
  const user = await currentUser()
  if (!user || !googleEnabled()) {
    return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
  }
  const friendId = await acceptFriend((await req.json()).code, user.id)
  return friendId
    ? NextResponse.json({ href: `/friends/${friendId}` })
    : NextResponse.json({ error: 'That link no longer works.' }, { status: 404 })
}

/** Ends it for both people. */
export async function DELETE(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
  await removeFriend(user.id, (await req.json()).id)
  return NextResponse.json({ href: '/friends' })
}
