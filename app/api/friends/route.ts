import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import {
  acceptFriend,
  askFriend,
  cancelRequest,
  declineFriend,
  removeFriend,
  type Asked,
} from '@/lib/friends'
import { googleEnabled } from '@/lib/google'
import { checkRate } from '@/lib/rateLimit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const SAY: Record<Asked, string> = {
  asked: 'Asked. You’ll be friends once they say yes.',
  friends: 'They had asked you too, so you’re friends now.',
  already: 'You’re already friends.',
  self: 'That’s your own email.',
  invalid: 'That doesn’t look like an email.',
}

const signedOut = () => NextResponse.json({ message: 'Sign in first.' }, { status: 401 })

/** Everyone here is matched by email, which only means something with Google on. */
const person = async () => (googleEnabled() ? currentUser() : null)

/** Ask someone, by email. */
export async function POST(req: Request) {
  const user = await person()
  if (!user) return signedOut()
  const rate = await checkRate(user.id, 'friend')
  if (!rate.ok) {
    return NextResponse.json(
      { message: 'That’s a lot of friends. Try again in an hour.' },
      { status: 429, headers: { 'retry-after': String(rate.retryAfter) } },
    )
  }
  const said = await askFriend(user, (await req.json()).email)
  const ok = said === 'asked' || said === 'friends'
  return NextResponse.json({ message: SAY[said] }, { status: ok ? 200 : 400 })
}

/** Say yes to someone who asked you. */
export async function PUT(req: Request) {
  const user = await person()
  if (!user) return signedOut()
  return (await acceptFriend(user, (await req.json()).id))
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ message: 'They took it back.' }, { status: 404 })
}

/** `id` ends a friendship for both, `request` says no to one, `email` takes yours back. */
export async function DELETE(req: Request) {
  const user = await currentUser()
  if (!user) return signedOut()
  const { id, request, email } = await req.json()
  if (id) await removeFriend(user.id, id)
  if (request) await declineFriend(user, request)
  if (email) await cancelRequest(user.id, email)
  return NextResponse.json({ ok: true })
}
