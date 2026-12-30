import 'server-only'
import { randomInt } from 'node:crypto'
import { cookies } from 'next/headers'
import { mayEnter, readSealed, safeEqual, setSealed, sign, signInWithEmail } from './auth'
import { sql, transaction } from './db'
import { emailEnabled, sendCode } from './email'
import { newCode } from './cellars'

/**
 * Signing in with a code sent by email, for people without a Google account.
 * A code rather than a link, because a link opens in Safari and the installed
 * app keeps its own cookies.
 *
 * Six digits are guessable, so each code allows a few tries, only from the
 * browser that asked, and an address can only be sent so many.
 */
const COOKIE = 'nosey_code'
const TRIES = 5
const PER_EMAIL_HOUR = 5
const PER_EMAIL_DAY = 10
const PER_PLACE_HOUR = 20
/** Everyone together. Keeps a flood under what a free mail account may send. */
const PER_DAY = 300

/** Plain addresses only. Anything a mail server might read twice is turned away. */
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/

type Asked = { id: string; email: string; invite?: string }

export function cleanEmail(typed: unknown): string | null {
  const email = typeof typed === 'string' ? typed.trim().toLowerCase() : ''
  return email.length <= 254 && EMAIL.test(email) ? email : null
}

/**
 * Notes the request and returns the job of sending it, or null when there have
 * been too many. The job runs after the answer has gone out, so neither what
 * is said nor how long it takes shows whether anybody has added this address.
 */
export async function askForCode(
  email: string,
  place: string,
  invite?: string,
): Promise<(() => Promise<void>) | null> {
  const id = newCode()
  const code = String(randomInt(1_000_000)).padStart(6, '0')
  const hash = await sign(`code:${id}:${code}`)
  const from = await sign(`place:${place}`)
  // One at a time, or a burst would all be counted before any had been written.
  const [, , made] = await transaction([
    sql`select pg_advisory_xact_lock(hashtext('login_codes'))`,
    sql`delete from login_codes where created_at < now() - interval '2 days'`,
    sql`
      insert into login_codes (id, email, code_hash, place_hash)
      select ${id}, ${email}, ${hash}, ${from}
      where (select count(*) from login_codes
             where email = ${email} and created_at > now() - interval '1 hour') < ${PER_EMAIL_HOUR}::int
        and (select count(*) from login_codes
             where email = ${email} and created_at > now() - interval '1 day') < ${PER_EMAIL_DAY}::int
        and (select count(*) from login_codes
             where place_hash = ${from} and created_at > now() - interval '1 hour') < ${PER_PLACE_HOUR}::int
        and (select count(*) from login_codes
             where created_at > now() - interval '1 day') < ${PER_DAY}::int
      returning id
    `,
  ])
  if (!made.length) return null

  await setSealed(COOKIE, { id, email, invite } satisfies Asked)
  return async () => {
    if (await mayEnter(email, invite)) await sendCode(email, code)
  }
}

/** The address this browser is waiting on a code for, so a reload picks up where it was. */
export async function waitingFor(): Promise<string | undefined> {
  return emailEnabled() ? (await readSealed<Asked>(COOKIE))?.email : undefined
}

export async function forgetCode(): Promise<void> {
  ;(await cookies()).delete(COOKIE)
}

export type Checked = { said: 'ok' | 'wrong' | 'over' | 'denied'; invite?: string }

export async function checkCode(typed: unknown): Promise<Checked> {
  const asked = await readSealed<Asked>(COOKIE)
  if (!asked) return { said: 'over' }
  const code = typeof typed === 'string' ? typed.replace(/\D/g, '') : ''
  // Not a guess, so it does not use one up.
  if (code.length !== 6) return { said: 'wrong' }

  // Counted before it is looked at, so guessing several at once gains nothing.
  const [row] = (await sql`
    update login_codes set tries = tries + 1
    where id = ${asked.id} and tries < ${TRIES} and used_at is null
      and created_at > now() - interval '10 minutes'
    returning code_hash
  `) as { code_hash: string }[]
  if (!row) return { said: 'over' }
  if (!safeEqual(await sign(`code:${asked.id}:${code}`), row.code_hash)) return { said: 'wrong' }

  const used = (await sql`
    update login_codes set used_at = now() where id = ${asked.id} and used_at is null returning id
  `) as unknown[]
  if (!used.length) return { said: 'over' }

  await forgetCode()
  return (await signInWithEmail(asked.email, asked.invite))
    ? { said: 'ok', invite: asked.invite }
    : { said: 'denied' }
}
