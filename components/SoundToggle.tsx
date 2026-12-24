'use client'

import { useEffect, useState } from 'react'
import { play, setSound, soundOn } from '@/lib/sound'

export function SoundToggle() {
  const [on, setOn] = useState(true)
  useEffect(() => setOn(soundOn()), [])

  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        setSound(!on)
        setOn(!on)
        if (!on) play('clink')
      }}
      className="min-h-[44px] self-center px-3 text-[14px] font-semibold text-sub underline active:text-ink"
    >
      Sound: {on ? 'on' : 'off'}
    </button>
  )
}
