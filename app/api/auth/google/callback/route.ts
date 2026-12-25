import { NextResponse } from 'next/server'
import { finishAttempt, signInWithGoogle } from '@/lib/auth'
import { emailAllowed, exchange, googleEnabled, originOf } from '@/lib/google'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const origin = originOf(req)
  const home = (problem?: string) =>
    NextResponse.redirect(`${origin}/${problem ? `?signin=${problem}` : ''}`)
  if (!googleEnabled()) return home()

  const params = new URL(req.url).searchParams
  const attempt = await finishAttempt()

  // The state cookie proves this browser started this sign-in.
  if (!attempt || params.get('state') !== attempt.state) return home('expired')
  const code = params.get('code')
  if (!code) return home(params.get('error') === 'access_denied' ? 'cancelled' : 'failed')

  try {
    const who = await exchange(origin, code, attempt)
    if (!emailAllowed(who.email)) return home('denied')
    await signInWithGoogle(who)
    if (attempt.invite) return NextResponse.redirect(`${origin}/join/${attempt.invite}`)
    if (attempt.friend) return NextResponse.redirect(`${origin}/friend/${attempt.friend}`)
    return home()
  } catch (e) {
    console.error('google sign-in', e)
    return home('failed')
  }
}
