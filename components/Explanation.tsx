'use client'

import { useEffect, useState } from 'react'
import { Failed, Working } from '@/components/Waiting'

type Check = {
  axis: string
  your_call: string
  reference: string
  verdict: 'matches' | 'too low' | 'too high'
  note: string
}

type Body = {
  what_youre_drinking: string
  structure_check: Check[]
  why_it_tastes_like_this: string
  flavor_reflection: string
}

/**
 * Misses first and in full; matches folded to a line each. The whole point of
 * the structure check is noticing when a call is off, and one miss sitting
 * fifth in a list of seven identical rows is a miss nobody reads.
 */
function StructureCalls({ checks }: { checks: Check[] }) {
  const misses = checks.filter((c) => c.verdict !== 'matches')
  const matches = checks.filter((c) => c.verdict === 'matches')

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="eyebrow">How your ratings compare</h3>
        <span className="text-[14px] font-bold text-ink">
          {matches.length} of {checks.length} matched
        </span>
      </div>

      {misses.map((c) => (
        <div key={c.axis} className="flex flex-col gap-1.5 border-l-[3px] border-ink pl-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[17px] font-bold capitalize text-ink">{c.axis}</span>
            <span className="rounded-full border-2 border-ink bg-amber px-2 py-0.5 text-[12px] font-bold uppercase tracking-[0.04em] text-ink">
              {c.verdict}
            </span>
          </div>
          <span className="text-[15px] font-medium text-muted">
            You said <b className="text-ink">{c.your_call}</b> · reference{' '}
            <b className="text-ink">{c.reference}</b>
          </span>
          <p className="text-[16px] leading-relaxed text-ink text-pretty">{c.note}</p>
        </div>
      ))}

      {matches.length > 0 && (
        <div className="flex flex-col">
          {matches.map((c) => (
            <details key={c.axis} className="group border-t-2 border-hairline last:border-b-2">
              <summary className="flex min-h-[46px] cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                <span className="text-[15px] font-bold capitalize text-ink">{c.axis}</span>
                <span className="flex items-center gap-2 text-[15px] font-medium text-muted">
                  {c.your_call}
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="group-open:rotate-180"
                    aria-hidden
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </span>
              </summary>
              <p className="pb-3 text-[15px] leading-relaxed text-ink text-pretty">{c.note}</p>
            </details>
          ))}
        </div>
      )}
    </section>
  )
}

export function Explanation({ bottleId }: { bottleId: string }) {
  const [body, setBody] = useState<Body | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setFailed(false)
    ;(async () => {
      try {
        const res = await fetch('/api/explain', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ bottleId }),
        })
        if (!res.ok) throw new Error(String(res.status))
        const json = await res.json()
        if (!cancelled) setBody(json)
      } catch {
        if (!cancelled) setFailed(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [bottleId, attempt])

  if (failed) return <Failed onRetry={() => setAttempt((n) => n + 1)} />
  if (!body) return <Working label="Reading your note…" />

  return (
    <div className="folder">
      <div className="folder-body gap-6">
        {/* They read the label, so the wine is not news. How they did is. */}
        <StructureCalls checks={body.structure_check} />

        <section className="flex flex-col gap-1.5">
          <h3 className="eyebrow">About this wine</h3>
          <p className="text-[16px] leading-relaxed text-pretty">{body.what_youre_drinking}</p>
        </section>

        <section className="flex flex-col gap-1.5">
          <h3 className="eyebrow">Why it tastes like this</h3>
          <p className="text-[16px] leading-relaxed text-pretty">{body.why_it_tastes_like_this}</p>
        </section>

        <section className="flex flex-col gap-1.5">
          <h3 className="eyebrow">Your words</h3>
          <p className="text-[16px] leading-relaxed text-pretty">{body.flavor_reflection}</p>
        </section>
      </div>
    </div>
  )
}
