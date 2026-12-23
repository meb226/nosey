'use client'

import { useState } from 'react'

export function ShareCellar() {
  const [url, setUrl] = useState<string | null>(null)
  const [state, setState] = useState<'idle' | 'busy' | 'failed' | 'copied'>('idle')

  async function open() {
    setState('busy')
    const res = await fetch('/api/cellar/invite', { method: 'POST' }).catch(() => null)
    const body = res?.ok ? await res.json().catch(() => null) : null
    setUrl(body?.url ?? null)
    setState(body?.url ? 'idle' : 'failed')
  }

  // A second tap on purpose: iOS only opens the share sheet straight from one.
  async function send() {
    if (!url) return
    if (navigator.share) {
      // Rejects when they close the sheet, which is not an error.
      await navigator.share({ title: 'Share my Nosey cellar', url }).catch(() => {})
      return
    }
    const ok = await navigator.clipboard?.writeText(url).then(
      () => true,
      () => false,
    )
    if (ok) setState('copied')
  }

  if (!url) {
    return (
      <button type="button" className="btn-quiet" onClick={open} disabled={state === 'busy'}>
        {state === 'busy'
          ? 'One moment'
          : state === 'failed'
            ? "Didn't work. Try again"
            : 'Share this cellar'}
      </button>
    )
  }

  return (
    <div className="folder">
      <div className="folder-body gap-3">
        <p className="text-[16px] leading-relaxed text-ink text-pretty">
          Anyone who joins can see every wine here and add their own. They need to be on
          Nosey&rsquo;s sign-in list first.
        </p>
        <input
          className="field min-h-[50px]"
          value={url}
          readOnly
          aria-label="Invite link"
          onFocus={(e) => e.target.select()}
        />
        <button type="button" className="btn" onClick={send}>
          {state === 'copied' ? 'Copied' : 'Send the link'}
        </button>
      </div>
    </div>
  )
}
