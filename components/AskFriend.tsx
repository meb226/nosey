'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const send = (method: string, body: object) =>
  fetch('/api/friends', {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null)

const FAILED = 'That didn’t work. Try again.'

/** Add someone by email. They still have to say yes. */
export function AskFriend() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState('')

  async function ask(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setBusy(true)
    setSaid('')
    const res = await send('POST', { email })
    const body = await res?.json().catch(() => null)
    setSaid(body?.message ?? FAILED)
    if (res?.ok) {
      setEmail('')
      router.refresh()
    }
    setBusy(false)
  }

  return (
    <form onSubmit={ask} className="folder" noValidate>
      <div className="folder-body gap-3">
        <label className="flex flex-col gap-2">
          <span className="eyebrow">Friend&rsquo;s email</span>
          <input
            type="email"
            className="field min-h-[50px]"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="The one they use for Google"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
          />
        </label>
        <button className="btn-quiet" disabled={busy}>
          {busy ? 'One moment' : 'Add friend'}
        </button>
        <p role="status" className="text-[15px] font-medium leading-snug text-ink text-pretty">
          {said || 'They’ll see it on their Friends page and can say yes.'}
        </p>
      </div>
    </form>
  )
}

/** Someone waiting for your yes. */
export function FriendRequest({ id, name }: { id: string; name: string }) {
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')

  async function answer(yes: boolean) {
    setState('busy')
    const res = yes ? await send('PUT', { id }) : await send('DELETE', { request: id })
    // Refreshed even when they took it back in the meantime, so the card goes.
    if (res?.ok || res?.status === 404) router.refresh()
    else setState('failed')
  }

  const button = 'min-h-[48px] flex-1 rounded-[9px] border-2 border-ink px-3 text-[16px] font-bold disabled:opacity-50'
  return (
    <div className="folder">
      <div className="folder-body gap-3">
        <h2 className="break-words text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink">Be friends with {name}?</h2>
        <p className="text-[15px] font-medium leading-snug text-ink text-pretty">
          You&rsquo;ll see the wines you&rsquo;ve each written up: the label, score, favorites,
          takeaway, and your level and points. Your cellars stay separate.
        </p>
        {state === 'failed' && (
          <p role="alert" className="text-[15px] font-bold text-ink">
            {FAILED}
          </p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            className={`${button} bg-ink text-white`}
            disabled={state === 'busy'}
            onClick={() => answer(true)}
          >
            Yes
          </button>
          <button
            type="button"
            className={button}
            disabled={state === 'busy'}
            onClick={() => answer(false)}
          >
            No thanks
          </button>
        </div>
      </div>
    </div>
  )
}

/** Who you have asked. Shown so a mistyped address can be spotted and taken back. */
export function Waiting({ emails }: { emails: string[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState('')

  async function cancel(email: string) {
    setBusy(email)
    await send('DELETE', { email })
    router.refresh()
    setBusy('')
  }

  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-[13px] font-bold uppercase tracking-[0.06em] text-sub">Waiting for a yes</h2>
      <ul className="flex flex-col">
        {emails.map((e) => (
          <li key={e} className="flex items-center justify-between gap-3">
            <span className="min-w-0 break-all text-[16px] font-semibold text-ink">{e}</span>
            <button
              type="button"
              disabled={busy === e}
              onClick={() => cancel(e)}
              aria-label={`Cancel ${e}`}
              className="min-h-[44px] flex-shrink-0 pl-4 text-[15px] font-bold text-sub underline active:text-ink"
            >
              Cancel
            </button>
          </li>
        ))}
      </ul>
      <p className="text-[14px] font-medium leading-snug text-sub text-pretty">
        We don&rsquo;t email them, so let them know. They need to be on Nosey&rsquo;s sign-in list
        first.
      </p>
    </div>
  )
}
