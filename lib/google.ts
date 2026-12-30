import 'server-only'

/**
 * Google sign-in, written out rather than pulled in as a library: it is one
 * redirect, one token exchange and one row lookup.
 */

const emails = (list: string | undefined) => (list ?? '').toLowerCase().split(/[\s,;]+/).filter(Boolean)

function config() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()
  const allowed = emails(process.env.NOSEY_ALLOWED_EMAILS)
  return clientId && clientSecret && allowed.length ? { clientId, clientSecret, allowed } : null
}

/**
 * All three settings or nothing. Half-configured keeps the passphrase, so a
 * deploy that lands before the settings do cannot lock anyone out.
 */
export function googleEnabled(): boolean {
  return config() !== null
}

/** On the list that is always let in. Everyone else needs somebody here to add them. */
export function emailAllowed(email: string | null): boolean {
  return !!email && !isBlocked(email) && !!config()?.allowed.includes(email.toLowerCase())
}

/** Kept out whoever adds them, and nobody they add gets in on their word. */
export const blockedEmails = () => emails(process.env.NOSEY_BLOCKED_EMAILS)

export const isBlocked = (email: string | null) =>
  !!email && blockedEmails().includes(email.toLowerCase())

/** The address the browser is actually on. Google only accepts registered ones. */
export function originOf(req: Request): string {
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0]
  const url = new URL(req.url)
  return `${proto ?? url.protocol.replace(':', '')}://${host ?? url.host}`
}

export const callbackUrl = (origin: string) => `${origin}/api/auth/google/callback`

async function challengeFor(verifier: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return Buffer.from(hash).toString('base64url')
}

export type Attempt = {
  state: string
  nonce: string
  verifier: string
  /** Set when they arrived by an invite link, so they come back to it. */
  invite?: string
}

export function newAttempt(): Attempt {
  const random = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
  return { state: random(), nonce: random(), verifier: random() }
}

export async function authorizeUrl(origin: string, a: Attempt): Promise<string> {
  const c = config()
  if (!c) throw new Error('Google sign-in is not configured')
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: c.clientId,
    redirect_uri: callbackUrl(origin),
    response_type: 'code',
    scope: 'openid email profile',
    state: a.state,
    nonce: a.nonce,
    code_challenge: await challengeFor(a.verifier),
    code_challenge_method: 'S256',
    // Always ask which account, so picking the wrong one is not permanent.
    prompt: 'select_account',
  }).toString()
  return url.toString()
}

export type GoogleIdentity = {
  sub: string
  email: string
  name: string
  /**
   * Google runs this mailbox, so it knows whose it is now. For any other
   * address it only knows who it belonged to when the account was made.
   */
  hosted: boolean
}

/**
 * Swap the one-time code for who they are. The ID token's signature is not
 * checked because it arrives straight from Google over TLS, not through the
 * browser; the claims inside it still are.
 */
export async function exchange(origin: string, code: string, a: Attempt): Promise<GoogleIdentity> {
  const c = config()
  if (!c) throw new Error('Google sign-in is not configured')

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: c.clientId,
      client_secret: c.clientSecret,
      redirect_uri: callbackUrl(origin),
      grant_type: 'authorization_code',
      code_verifier: a.verifier,
    }),
    cache: 'no-store',
  })
  if (!res.ok) {
    // Google's error code names the bad setting and carries nothing private.
    const { error } = await res.json().catch(() => ({ error: 'unreadable' }))
    throw new Error(`Google token exchange failed: ${res.status} ${error}`)
  }

  const { id_token } = await res.json()
  const t = JSON.parse(Buffer.from(String(id_token).split('.')[1], 'base64url').toString())

  if (t.iss !== 'https://accounts.google.com' && t.iss !== 'accounts.google.com') {
    throw new Error('Google token: wrong issuer')
  }
  if (t.aud !== c.clientId) throw new Error('Google token: wrong audience')
  if (!(t.exp * 1000 > Date.now())) throw new Error('Google token: expired')
  if (t.nonce !== a.nonce) throw new Error('Google token: wrong nonce')
  if (!t.sub || !t.email || t.email_verified !== true) {
    throw new Error('Google token: no verified email')
  }

  const email = String(t.email).toLowerCase()
  return {
    sub: String(t.sub),
    email,
    hosted: email.endsWith('@gmail.com') || !!t.hd,
    name: String(t.given_name ?? t.name ?? '').trim().slice(0, 40),
  }
}
