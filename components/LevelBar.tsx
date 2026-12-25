import type { Standing } from '@/lib/game'

/** Progress to the next level, with the words beside it so it is not colour alone. */
export function LevelBar({ at }: { at: Pick<Standing, 'points' | 'next' | 'progress'> }) {
  return (
    <span className="flex flex-col gap-1.5">
      <span className="h-3.5 overflow-hidden rounded-full border-2 border-ink bg-white" aria-hidden>
        <span
          className="fill block h-full rounded-r-full bg-amber"
          style={{ width: `${Math.round(at.progress * 100)}%` }}
        />
      </span>
      <span className="text-[14px] font-medium text-muted">
        {at.next
          ? `${at.next.from - at.points} points to ${at.next.name}`
          : 'The top. There is nowhere left to climb.'}
      </span>
    </span>
  )
}
