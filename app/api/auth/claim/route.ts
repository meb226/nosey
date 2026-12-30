import { NextResponse } from 'next/server'
import { claimProfile, pendingIdentity } from '@/lib/auth'
import { withInvite } from '@/lib/cellars'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** First Google sign-in only: attach it to an existing cellar, or start new. */
export async function POST(req: Request) {
  const who = await pendingIdentity()
  if (!who) return NextResponse.json({ error: 'That took too long. Sign in again.' }, { status: 401 })

  const { userId, name, invite } = await req.json()
  // The link they signed in with counts even if the page leaves it out: it can
  // be the only reason they were let in, and it has to be used up.
  const code = invite ?? who.invite

  if (userId != null) {
    if (typeof userId !== 'string' || !/^[0-9a-f-]{36}$/i.test(userId)) {
      return NextResponse.json({ error: 'Pick a name.' }, { status: 400 })
    }
  } else if (typeof name !== 'string' || !name.trim() || name.trim().length > 40) {
    return NextResponse.json({ error: 'Enter a name, 40 letters at most.' }, { status: 400 })
  }

  const claim = (groupId?: string) =>
    claimProfile(who, userId != null ? { userId } : { name: name.trim() }, groupId)
  const claimed = code != null ? await withInvite(String(code), claim) : await claim()
  // Stop rather than quietly start them a separate cellar.
  if (claimed === 'gone') {
    return NextResponse.json({ error: 'That invite link no longer works.' }, { status: 404 })
  }
  return claimed
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "You can't use that name." }, { status: 409 })
}
