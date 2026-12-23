'use client'

import { useState } from 'react'

export function SignOut({ as, label = 'Sign out' }: { as: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')

  async function go() {
    setState('busy')
    const res = await fetch('/api/auth', { method: 'DELETE' }).catch(() => null)
    // A full load, so no cached screen of the last person's survives.
    if (res?.ok) window.location.assign('/')
    else setState('failed')
  }

  return (
    <div className="flex flex-col items-center text-[14px] font-medium text-sub">
      <span className="max-w-full truncate">Signed in as {as}</span>
      <button
        type="button"
        onClick={go}
        disabled={state === 'busy'}
        className="min-h-[44px] px-4 font-bold underline active:text-ink"
      >
        {state === 'failed' ? "Didn't work. Try again" : label}
      </button>
    </div>
  )
}
