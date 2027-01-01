'use client'

import { AXIS_BY_KEY } from '@/lib/axes'

export type NoteExtras = {
  score: number | null
  buy_again: boolean | null
  drink_with: string
  takeaway: string
}

/** Everything in a note that is opinion: asked while tasting, and changeable afterwards. */
export function NoteFields({
  value,
  onChange,
}: {
  value: NoteExtras
  onChange: (changed: Partial<NoteExtras>) => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <span className="eyebrow">Score</span>
        <span className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Lower the score"
            onClick={() => onChange({ score: Math.max(1, (value.score ?? 8) - 1) })}
            className="h-12 w-12 rounded-[9px] border-2 border-ink bg-white text-[23px] font-bold leading-none text-ink active:bg-ink active:text-white"
          >
            −
          </button>
          <span
            className={`min-w-[60px] text-center text-[33px] font-extrabold tracking-[-0.026em] ${
              value.score == null ? 'text-empty' : 'text-ink'
            }`}
          >
            {value.score ?? '—'}
          </span>
          <button
            type="button"
            aria-label="Raise the score"
            onClick={() => onChange({ score: Math.min(10, (value.score ?? 6) + 1) })}
            className="h-12 w-12 rounded-[9px] border-2 border-ink bg-white text-[23px] font-bold leading-none text-ink active:bg-ink active:text-white"
          >
            +
          </button>
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <span className="eyebrow">Buy it again</span>
        <div className="flex gap-[7px]">
          {[true, false].map((yes) => (
            <button
              key={String(yes)}
              type="button"
              aria-pressed={value.buy_again === yes}
              className="opt flex-1 justify-center"
              style={value.buy_again === yes ? { background: AXIS_BY_KEY.acidity.fill } : undefined}
              onClick={() => onChange({ buy_again: value.buy_again === yes ? null : yes })}
            >
              {yes ? 'Yes' : 'No'}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-2">
        <span className="eyebrow">Drink it with</span>
        <input
          className="field min-h-[50px]"
          value={value.drink_with}
          onChange={(e) => onChange({ drink_with: e.target.value })}
          placeholder="Oysters, or anything salty"
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="eyebrow">Anything else</span>
        <textarea
          className="field resize-none"
          rows={3}
          value={value.takeaway}
          onChange={(e) => onChange({ takeaway: e.target.value })}
          placeholder="The one thing you want to remember"
        />
      </label>
    </div>
  )
}
