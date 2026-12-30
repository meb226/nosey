import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { findInvite, moveToCellar, withInvite } from '@/lib/cellars'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** For someone who already has an account. New people join as they sign up. */
export async function POST(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })

  const { code } = await req.json()
  const invite = await findInvite(code)
  if (!invite) return NextResponse.json({ error: 'That link no longer works.' }, { status: 404 })
  if (invite.groupId === user.groupId) return NextResponse.json({ ok: true })

  const joined = await withInvite(code, (to) => moveToCellar(user.id, user.groupId, to))
  if (joined === 'gone') {
    return NextResponse.json({ error: 'That link no longer works.' }, { status: 404 })
  }
  return joined
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: 'Your cellar already has wines in it.' }, { status: 409 })
}
