import { NextResponse } from 'next/server'
import { claimProfile, pendingIdentity } from '@/lib/auth'
import { findInvite } from '@/lib/cellars'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** First Google sign-in only: attach it to an existing cellar, or start new. */
export async function POST(req: Request) {
  const who = await pendingIdentity()
  if (!who) return NextResponse.json({ error: 'That took too long. Sign in again.' }, { status: 401 })

  const { userId, name, invite: code } = await req.json()
  const invite = code != null ? await findInvite(code) : null
  // Stop rather than quietly start them a separate cellar.
  if (code != null && !invite) {
    return NextResponse.json({ error: 'That invite link no longer works.' }, { status: 404 })
  }

  if (userId != null) {
    if (typeof userId !== 'string' || !/^[0-9a-f-]{36}$/i.test(userId)) {
      return NextResponse.json({ error: 'Pick a name.' }, { status: 400 })
    }
    return (await claimProfile(who, { userId }, invite?.groupId))
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: "You can't use that name." }, { status: 409 })
  }

  if (typeof name !== 'string' || !name.trim() || name.trim().length > 40) {
    return NextResponse.json({ error: 'Enter a name, 40 letters at most.' }, { status: 400 })
  }
  await claimProfile(who, { name: name.trim() }, invite?.groupId)
  return NextResponse.json({ ok: true })
}
