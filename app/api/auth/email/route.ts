import { after, NextResponse } from 'next/server'
import { emailEnabled } from '@/lib/email'
import { askForCode, checkCode, cleanEmail, forgetCode } from '@/lib/emailCode'
import { isInviteCode } from '@/lib/cellars'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const no = (error: string, status: number) => NextResponse.json({ error }, { status })
const off = () => no('Sign in with Google instead.', 403)

/** Ask for a code. The answer is the same whether or not anyone has added the address. */
export async function POST(req: Request) {
  if (!emailEnabled()) return off()
  const body = await req.json().catch(() => null)
  const email = cleanEmail(body?.email)
  if (!email) return no('That doesn’t look like an email.', 400)

  const place = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? ''
  const send = await askForCode(email, place, isInviteCode(body?.invite) ? body.invite : undefined)
  if (!send) return no('Too many codes for now. Try again later.', 429)

  after(() => send().catch((e) => console.error('sign-in code not sent', e?.code, e?.responseCode)))
  return NextResponse.json({ ok: true })
}

/** Hand the code in. */
export async function PUT(req: Request) {
  if (!emailEnabled()) return off()
  const body = await req.json().catch(() => null)
  const checked = await checkCode(body?.code)
  if (checked.said === 'wrong') return no('That’s not the code. Check it and try again.', 400)
  if (checked.said === 'over') return no('That code no longer works. Get a new one.', 401)
  if (checked.said === 'denied') return no('Nobody has added that email yet. Ask a friend here to add it.', 403)
  return NextResponse.json({ ok: true, to: checked.invite ? `/join/${checked.invite}` : '/' })
}

/** Never mind, a different address. */
export async function DELETE() {
  await forgetCode()
  return NextResponse.json({ ok: true })
}
