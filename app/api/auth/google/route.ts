import { NextResponse } from 'next/server'
import { startAttempt } from '@/lib/auth'
import { isInviteCode } from '@/lib/cellars'
import { authorizeUrl, googleEnabled, originOf } from '@/lib/google'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const origin = originOf(req)
  if (!googleEnabled()) return NextResponse.redirect(`${origin}/`)

  const params = new URL(req.url).searchParams
  const [join, add] = [params.get('join'), params.get('friend')]
  const invite = isInviteCode(join) ? join : undefined
  const friend = isInviteCode(add) ? add : undefined

  // Every test build gets its own address and Google only knows the branch's
  // stable one, so previews start from there.
  const branch = process.env.VERCEL_BRANCH_URL
  if (process.env.VERCEL_ENV === 'preview' && branch && origin !== `https://${branch}`) {
    const back = invite ? `?join=${invite}` : friend ? `?friend=${friend}` : ''
    return NextResponse.redirect(`https://${branch}/api/auth/google${back}`)
  }

  return NextResponse.redirect(await authorizeUrl(origin, await startAttempt({ invite, friend })))
}
