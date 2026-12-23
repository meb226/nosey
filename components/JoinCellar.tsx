'use client'

import { useState } from 'react'
import { HomeLink } from '@/components/HomeLink'

export function JoinCellar({ code, names }: { code: string; names: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function join() {
    setBusy(true)
    setError(null)
    const res = await fetch('/api/cellar/join', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
    }).catch(() => null)
    if (res?.ok) {
      window.location.assign('/cellar')
      return
    }
    const body = await res?.json().catch(() => null)
    setError(body?.error ?? "That didn't work. Try again.")
    setBusy(false)
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-5 px-5 pb-6 pt-3">
        <HomeLink />
        <div className="flex flex-col gap-2">
          <h1 className="text-[32px] font-extrabold leading-[1.02] tracking-[-0.028em] text-headline text-pretty">
            Share a cellar with {names}?
          </h1>
          <p className="text-[16px] font-medium leading-relaxed text-sub text-pretty">
            You&rsquo;ll see each other&rsquo;s wines, and any you add go in the same place.
          </p>
        </div>
        {error && (
          <p role="alert" className="text-center text-[15px] font-bold text-ink text-balance">
            {error}
          </p>
        )}
        <button className="btn" onClick={join} disabled={busy}>
          {busy ? 'One moment' : 'Share a cellar'}
        </button>
      </div>
    </main>
  )
}
