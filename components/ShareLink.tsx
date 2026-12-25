'use client'

import { useState } from 'react'

/** A button that makes an invite link and then sends it. */
export function ShareLink({
  endpoint,
  label,
  title,
  note,
}: {
  endpoint: string
  label: string
  title: string
  note: string
}) {
  const [url, setUrl] = useState<string | null>(null)
  const [state, setState] = useState<'idle' | 'busy' | 'failed' | 'copied'>('idle')

  async function open() {
    setState('busy')
    const res = await fetch(endpoint, { method: 'POST' }).catch(() => null)
    const body = res?.ok ? await res.json().catch(() => null) : null
    setUrl(body?.url ?? null)
    setState(body?.url ? 'idle' : 'failed')
  }

  // A second tap on purpose: iOS only opens the share sheet straight from one.
  async function send() {
    if (!url) return
    if (navigator.share) {
      // Rejects when they close the sheet, which is not an error.
      await navigator.share({ title, url }).catch(() => {})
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
            : label}
      </button>
    )
  }

  return (
    <div className="folder">
      <div className="folder-body gap-3">
        <p className="text-[16px] leading-relaxed text-ink text-pretty">
          {note}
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
