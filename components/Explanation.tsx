'use client'

import { useEffect, useState } from 'react'
import { RewardCard } from '@/components/RewardCard'
import { Failed, Working } from '@/components/Waiting'
import { AXIS_BY_KEY } from '@/lib/axes'
import {
  place,
  readExplanation,
  type Comparison,
  type ExplanationBody,
  type Page,
} from '@/lib/explanation'
import palette from '@/palette.json'

/** The scale they rated on: shaded where this kind of wine usually sits, a dot where they put it. */
function Scale({ at, color }: { at: NonNullable<ReturnType<typeof place>>; color: string }) {
  return (
    <span className="flex h-6 items-center gap-1" aria-hidden>
      {Array.from({ length: at.steps }, (_, i) => (
        <span
          key={i}
          className="flex h-3.5 flex-1 items-center justify-center rounded-full"
          style={{ background: i >= at.from && i <= at.to ? color : palette.hairline }}
        >
          {i === at.you && (
            <span className="pop h-6 w-6 rounded-full border-[3px] border-white bg-ink" />
          )}
        </span>
      ))}
    </span>
  )
}

function Rating({ c }: { c: Comparison }) {
  const axis = AXIS_BY_KEY[c.axis]
  const at = place(c)
  const typical =
    c.typical_from === c.typical_to ? c.typical_from : `${c.typical_from} to ${c.typical_to}`

  return (
    <div className="flex flex-col gap-1.5">
      <h4 className="text-[17px] font-bold text-ink">{axis?.label ?? c.axis}</h4>
      {at && <Scale at={at} color={axis.fill ?? axis.chip} />}
      <p className="text-[15px] font-medium text-muted">
        You: <b className="text-ink">{c.yours}</b> · Usually: <b className="text-ink">{typical}</b>
      </p>
      <p className="text-[16px] leading-snug text-ink text-pretty">{c.note}</p>
    </div>
  )
}

/**
 * A comparison, not a mark. Points are added up elsewhere, and only ever for
 * what landed. No verdict here: the other side is what is
 * usual for this kind of wine, not a measurement of the bottle on the table.
 * Ratings that differ come first, because that is where there is something to
 * taste for; the rest fold away.
 */
function Ratings({ all }: { all: Comparison[] }) {
  const differ = all.filter((c) => !place(c)?.inside)
  const close = all.filter((c) => place(c)?.inside)
  if (all.length === 0) return null

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <h3 className="eyebrow">You and a typical bottle</h3>
        <p className="text-[15px] font-medium leading-snug text-muted text-pretty">
          The dot is you. The color is where wines like this usually land. Yours can differ.
        </p>
      </div>

      {differ.map((c) => (
        <Rating key={c.axis} c={c} />
      ))}

      {close.length > 0 && (
        <details className="group border-y-2 border-hairline">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 py-2 [&::-webkit-details-marker]:hidden">
            <span className="text-[15px] font-medium text-muted">
              On target:{' '}
              <b className="text-ink">
                {close.map((c) => AXIS_BY_KEY[c.axis].label.toLowerCase()).join(', ')}
              </b>
            </span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="flex-shrink-0 group-open:rotate-180"
              aria-hidden
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </summary>
          <div className="flex flex-col gap-5 pb-4 pt-2">
            {close.map((c) => (
              <Rating key={c.axis} c={c} />
            ))}
          </div>
        </details>
      )}
    </section>
  )
}

/** Explanations saved before bullets are one long paragraph. */
function Points({ title, points }: { title: string; points: string[] }) {
  if (points.length === 0) return null
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="eyebrow">{title}</h3>
      {points.length === 1 ? (
        <p className="text-[16px] leading-relaxed text-pretty">{points[0]}</p>
      ) : (
        <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-folder">
          {points.map((p) => (
            <li key={p} className="text-[16px] leading-snug text-pretty">
              {p}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const KIND = { winery: 'Winery', review: 'Review', shop: 'Shop' }

/** Says plainly whether this bottle was found, then links to where. */
function Pages({ pages }: { pages: Page[] }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h3 className="eyebrow">This wine online</h3>
      {pages.length === 0 && (
        <p className="text-[16px] leading-relaxed text-pretty">
          Nosey couldn&rsquo;t find this exact wine online, so this is based on wines like it.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <a
            key={p.url}
            href={p.url}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[48px] max-w-full flex-col justify-center rounded-[9px] border-2 border-ink px-3 py-1.5 active:bg-hairline"
          >
            <span className="text-[13px] font-medium leading-tight text-muted">
              {KIND[p.kind]}
              {p.kind !== 'winery' && !p.same_vintage && ' · may be another year'}
            </span>
            <span className="truncate text-[15px] font-bold leading-tight text-ink">
              {new URL(p.url).hostname.replace(/^www\./, '')}
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}

export function Explanation({ bottleId, level }: { bottleId: string; level: number }) {
  const [body, setBody] = useState<ExplanationBody | null>(null)
  const [failed, setFailed] = useState(false)
  const [spent, setSpent] = useState(false)
  const [fresh, setFresh] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setFailed(false)
    const asked = Date.now()
    ;(async () => {
      try {
        const res = await fetch('/api/explain', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ bottleId }),
        })
        const json = await res.json()
        if (!cancelled) setSpent(!!json.spent)
        if (!res.ok) throw new Error(String(res.status))
        if (cancelled) return
        setBody(readExplanation(json))
        // Only after a real wait. Opening a saved one should be quiet.
        setFresh(Date.now() - asked > 1500)
      } catch {
        if (!cancelled) setFailed(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [bottleId, attempt])

  if (failed) return <Failed spent={spent} onRetry={() => setAttempt((n) => n + 1)} />
  if (!body) return (
      <Working
        level={level}
        label="Looking up your wine and reading your note…"
        lines={['Poking my nose in…', 'Giving it a swirl…', 'Letting it breathe…', 'Reading the fine print…']}
      />
    )

  return (
    <div className="flex flex-col gap-3.5">
      <RewardCard bottleId={bottleId} fresh={fresh} />
      <div className="folder">
        <div className="folder-body gap-6">
          {/* They read the label, so the wine is not news. How it compared is. */}
          <Ratings all={body.structure_check} />

          <section className="flex flex-col gap-1.5">
            <h3 className="eyebrow">About this wine</h3>
            <p className="text-[16px] leading-relaxed text-pretty">{body.what_youre_drinking}</p>
          </section>

          <Points title="Why it tastes like this" points={body.why_it_tastes_like_this} />
          <Points title="Your words" points={body.flavor_reflection} />
          {body.pages && <Pages pages={body.pages} />}
        </div>
      </div>
    </div>
  )
}
