'use client'

import { useState } from 'react'

export function AddFriend({ code, name }: { code: string; name: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function add() {
    setBusy(true)
    setError(null)
    const res = await fetch('/api/friends', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
    }).catch(() => null)
    const body = await res?.json().catch(() => null)
    if (res?.ok && body?.href) {
      window.location.assign(body.href)
      return
    }
    setError(body?.error ?? "That didn't work. Try again.")
    setBusy(false)
  }

  return (
    <>
      <h1 className="text-[32px] font-extrabold leading-[1.02] tracking-[-0.028em] text-headline text-pretty">
        Be friends with {name}?
      </h1>
      <p className="text-[16px] font-medium leading-relaxed text-sub text-pretty">
        You&rsquo;ll see the wines you&rsquo;ve each written up: the label, score, favorites,
        takeaway, and your level and points. Your cellars stay separate.
      </p>
      {error && (
        <p role="alert" className="text-center text-[15px] font-bold text-ink text-balance">
          {error}
        </p>
      )}
      <button className="btn" onClick={add} disabled={busy}>
        {busy ? 'One moment' : 'Add friend'}
      </button>
    </>
  )
}
