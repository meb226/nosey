import 'server-only'
import { createTransport } from 'nodemailer'
import { googleEnabled } from './google'

/**
 * Sending mail, which is only ever a sign-in code. Any provider that speaks
 * SMTP will do. Gmail is the default because it needs no domain.
 */
function config() {
  const user = process.env.EMAIL_USER?.trim()
  const typed = process.env.EMAIL_PASSWORD?.trim()
  if (!user || !typed) return null
  const host = process.env.EMAIL_HOST?.trim() || 'smtp.gmail.com'
  return {
    host,
    port: Number(process.env.EMAIL_PORT) || 465,
    user,
    // Google shows its app passwords in groups of four, and the spaces are not part of them.
    pass: host === 'smtp.gmail.com' ? typed.replace(/\s/g, '') : typed,
    from: process.env.EMAIL_FROM?.trim() || user,
  }
}

/** An extra beside Google, which brings the list of who is always let in. */
export const emailEnabled = () => googleEnabled() && config() !== null

export async function sendCode(to: string, code: string): Promise<void> {
  const c = config()
  if (!c) throw new Error('Email is not configured')
  const mail = createTransport({
    host: c.host,
    port: c.port,
    // These start in the clear and switch, which requireTLS insists on. The rest are encrypted throughout.
    secure: ![25, 587, 2525].includes(c.port),
    requireTLS: true,
    auth: { user: c.user, pass: c.pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  })
  await mail.sendMail({
    from: { name: 'Nosey', address: c.from },
    // As an object, so nothing in the address is read as more than an address.
    to: { name: '', address: to },
    subject: `${code} is your Nosey code`,
    text: `Your Nosey sign-in code is ${code}\n\nIt works once, for 10 minutes, on the phone you asked from. If you didn't ask for it, ignore this email. Nobody can sign in without the code.\n`,
  })
}
