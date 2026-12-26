'use client'

import { useState } from 'react'

/** Two taps, since only asking again undoes it. */
export function RemoveFriend({ id, name }: { id: string; name: string }) {
  const [state, setState] = useState<'idle' | 'sure' | 'busy' | 'failed'>('idle')

  async function remove() {
    setState('busy')
    const res = await fetch('/api/friends', {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id }),
    }).catch(() => null)
    if (res?.ok) window.location.assign('/friends')
    else setState('failed')
  }

  const link = 'min-h-[44px] px-4 text-[15px] font-bold text-sub underline active:text-ink'
  if (state === 'idle') {
    return (
      <button type="button" className={`self-center ${link}`} onClick={() => setState('sure')}>
        Remove friend
      </button>
    )
  }
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <p className="text-[15px] font-semibold text-ink text-balance">
        You and {name} won&rsquo;t see each other&rsquo;s wines anymore.
      </p>
      <div className="flex">
        <button type="button" className={link} onClick={remove} disabled={state === 'busy'}>
          {state === 'failed' ? "Didn't work. Try again" : 'Remove'}
        </button>
        <button type="button" className={link} onClick={() => setState('idle')}>
          Keep
        </button>
      </div>
    </div>
  )
}
