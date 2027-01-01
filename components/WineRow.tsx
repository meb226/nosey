import { AXES } from '@/lib/axes'
import palette from '@/palette.json'

export function Star({ className }: { className?: string }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <polygon points="12 2.6 15 9 22 9.9 17 14.7 18.2 21.6 12 18.3 5.8 21.6 7 14.7 2 9.9 9 9" />
    </svg>
  )
}

/** Stable colour per grape, so the shelf is scannable before you read a word. */
function hueFor(grape: string | null): string {
  if (!grape) return palette.empty
  let h = 0
  for (let i = 0; i < grape.length; i++) h = (h * 31 + grape.charCodeAt(i)) >>> 0
  const wheel = AXES.filter((a) => a.kind === 'level').map((a) => a.chip)
  return wheel[h % wheel.length]
}

export type CellarWine = {
  producer: string | null
  wine: string | null
  grape: string | null
  region: string | null
  vintage: number | null
  score: number | null
  favourite: boolean
  takeaway: string | null
  label_photo_url: string | null
}

/** One bottle on a shelf, yours or a friend's. Goes inside a `folder flex`. */
export function WineRow({ wine: r, nudge }: { wine: CellarWine; nudge?: string }) {
  return (
    <>
      <span
        className="w-3 flex-shrink-0 border-r-2 border-white"
        style={{ background: hueFor(r.grape) }}
        aria-hidden
      />
      {r.label_photo_url && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={r.label_photo_url}
          alt=""
          loading="lazy"
          className="w-[68px] flex-shrink-0 self-stretch bg-folderopen object-cover"
        />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1 bg-folder px-3.5 py-3.5 text-white">
        <span className="flex items-start justify-between gap-2.5">
          <span className="text-[17px] font-bold leading-tight tracking-[-0.014em] text-pretty">
            {[r.producer, r.wine].filter(Boolean).join(' ') || 'Untitled'}
          </span>
          <span className="flex flex-shrink-0 items-center gap-2">
            {r.favourite && <Star className="text-amber" />}
            {r.score != null && (
              <span className="inline-flex h-[27px] min-w-[33px] items-center justify-center rounded-[7px] border-2 border-white bg-white px-1.5 text-[14px] font-bold text-ink">
                {r.score}
              </span>
            )}
          </span>
        </span>
        <span className="text-[13px] font-medium text-onfoldermuted">
          {[r.grape, r.region, r.vintage].filter(Boolean).join(' · ')}
        </span>
        {nudge && <span className="text-[14px] font-bold text-amber">{nudge}</span>}
        {r.takeaway && <span className="text-[15px] leading-snug text-pretty">{r.takeaway}</span>}
      </span>
    </>
  )
}
