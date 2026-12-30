'use client'

import { useEffect, useState } from 'react'
import { Nosey } from '@/components/Nosey'

/** How long each line stays up. */
const TURN = 3200

/** The two states a generated note can be in before it exists: coming, or failed. */
export function Working({ label, lines, level }: { label: string; lines: string[]; level?: number }) {
  const all = [label, ...lines]
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTurn((n) => n + 1), TURN)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="folder" role="status">
      <div className="folder-body items-center gap-3 py-6">
        <div className="h-[132px] w-[132px] overflow-hidden rounded-[30px] border-[3px] border-ink bg-folder">
          <Nosey mood="busy" level={level} />
        </div>
        <p className="sr-only">{label}</p>
        <p
          key={turn}
          aria-hidden
          className="unfold min-h-[48px] text-center text-[17px] font-bold leading-snug text-ink text-balance"
        >
          {all[turn % all.length]}
        </p>
      </div>
    </div>
  )
}

/** `spent` is the daily limit, which trying again will not fix. */
export function Failed({ onRetry, spent }: { onRetry: () => void; spent?: boolean }) {
  return (
    <div className="folder" role="alert">
      <div className="folder-body gap-3">
        <p className="text-[16px] leading-relaxed text-ink">
          {spent
            ? 'We’ve used up today’s write-ups. Your note is saved, so come back tomorrow.'
            : 'That didn’t come through. Your note is saved.'}
        </p>
        {!spent && (
          <button type="button" className="btn-quiet" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  )
}
