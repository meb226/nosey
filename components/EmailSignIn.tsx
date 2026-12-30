'use client'

import { useState } from 'react'

const send = (method: string, body?: object) =>
  fetch('/api/auth/email', {
    method,
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  }).catch(() => null)

/**
 * For anyone without a Google account: an email address, then the code sent to
 * it. `children` is the Google button, which steps aside while a code is awaited.
 */
export function EmailSignIn({
  waiting,
  invite,
  children,
}: {
  waiting?: string
  invite?: string
  children: React.ReactNode
}) {
  const [email, setEmail] = useState(waiting ?? '')
  const [step, setStep] = useState<'email' | 'code'>(waiting ? 'code' : 'email')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState('')

  async function run(method: string, body: object) {
    setBusy(true)
    setSaid('')
    const res = await send(method, body)
    const answer = await res?.json().catch(() => null)
    if (!res?.ok) setSaid(answer?.error ?? 'That didn’t work. Try again.')
    return res?.ok ? answer : null
  }

  async function ask(again = false) {
    if (await run('POST', { email, invite })) {
      setCode('')
      setStep('code')
      if (again) setSaid('Sent again. Only the newest code works.')
    }
    setBusy(false)
  }

  async function enter() {
    const answer = await run('PUT', { code })
    // A full load, so the page is built for whoever just signed in.
    if (answer) window.location.assign(answer.to)
    else setBusy(false)
  }

  function back() {
    void send('DELETE')
    setStep('email')
    setCode('')
    setSaid('')
  }

  const small = 'min-h-[44px] px-3 text-[15px] font-bold text-sub underline active:text-headline disabled:opacity-50'
  const problem = said && (
    <p role="status" className="text-[15px] font-bold leading-snug text-ink text-pretty">
      {said}
    </p>
  )

  if (step === 'code') {
    return (
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void enter()
        }}
        className="flex flex-col gap-4"
      >
        <div className="folder">
          <div className="folder-body gap-3">
            <label className="flex flex-col gap-2">
              <span className="eyebrow">6-digit code</span>
              <input
                className="field min-h-[56px] text-center font-bold tracking-[0.3em] !text-[24px]"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
              />
            </label>
            {problem}
          </div>
        </div>
        <button className="btn" disabled={busy || code.length !== 6}>
          {busy ? 'One moment' : 'Sign in'}
        </button>
        {/* Below the button, so the number pad does not cover what they need next. */}
        <p className="text-[15px] font-medium leading-snug text-sub text-pretty">
          If somebody here has added{' '}
          <b className="text-headline [overflow-wrap:anywhere]">{email}</b>, a code is on its way. It can
          take a minute, and it may be in your spam folder. Nothing there? Ask your friend which email
          they added.
        </p>
        <div className="flex flex-wrap justify-center gap-x-3">
          <button type="button" className={small} disabled={busy} onClick={() => ask(true)}>
            Send a new code
          </button>
          <button type="button" className={small} disabled={busy} onClick={back}>
            Go back
          </button>
        </div>
      </form>
    )
  }

  return (
    <>
      {children}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (email.trim()) void ask()
        }}
        className="folder"
      >
        <div className="folder-body gap-3">
          <label className="flex flex-col gap-2">
            <span className="eyebrow">No Google account?</span>
            <input
              type="email"
              className="field min-h-[50px]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="email"
            />
          </label>
          {problem}
          <button className="btn-quiet" disabled={busy}>
            {busy ? 'One moment' : 'Email me a code'}
          </button>
        </div>
      </form>
    </>
  )
}
