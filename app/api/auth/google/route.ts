import { NextResponse } from 'next/server'
import { startAttempt } from '@/lib/auth'
import { authorizeUrl, googleEnabled, originOf } from '@/lib/google'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const origin = originOf(req)
  if (!googleEnabled()) return NextResponse.redirect(`${origin}/`)

  // Every test build gets its own address and Google only knows the branch's
  // stable one, so previews start from there.
  const branch = process.env.VERCEL_BRANCH_URL
  if (process.env.VERCEL_ENV === 'preview' && branch && origin !== `https://${branch}`) {
    return NextResponse.redirect(`https://${branch}/api/auth/google`)
  }

  return NextResponse.redirect(await authorizeUrl(origin, await startAttempt()))
}
