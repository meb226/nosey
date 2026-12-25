'use client'

import { useState } from 'react'
import { Nosey } from '@/components/Nosey'
import { play } from '@/lib/sound'

/** The winking glass and the name. Stacked on sign-in, side by side at home. Tap it for a sniff. */
export function Logo({ small = false, level }: { small?: boolean; level?: number }) {
  const [sniffs, setSniffs] = useState(0)

  return (
    <div className={small ? 'flex items-center gap-3' : 'flex flex-col items-center gap-4'}>
      <button
        type="button"
        aria-label="Make Nosey sniff"
        onClick={() => {
          setSniffs(sniffs + 1)
          play('sniff')
        }}
        className={`overflow-hidden bg-folder ${
          small
            ? 'h-[60px] w-[60px] rounded-[15px] border-2 border-ink'
            : 'h-[176px] w-[176px] rounded-[40px] border-[3px] border-ink'
        }`}
      >
        {/* A new key restarts the sniff on every tap. */}
        <Nosey key={sniffs} mood={sniffs ? 'sniff' : 'idle'} level={level} />
      </button>
      <h1 className={`font-logo font-extrabold leading-none text-headline ${small ? 'text-[46px]' : 'text-[84px]'}`}>
        Nosey
      </h1>
    </div>
  )
}
