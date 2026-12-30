'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Confetti } from '@/components/Confetti'
import { Film } from '@/components/Film'
import { LevelBar } from '@/components/LevelBar'
import { Nosey } from '@/components/Nosey'
import { Stamp } from '@/components/Stamp'
import type { Reward } from '@/lib/game'
import { play } from '@/lib/sound'

/** `fresh` is the first look at a new wine, the only time it makes a noise. */
export function RewardCard({ bottleId, fresh }: { bottleId: string; fresh: boolean }) {
  const [reward, setReward] = useState<Reward | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/reward?bottle=${bottleId}`)
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null)
      .then((r: Reward | null) => {
        if (cancelled || !r) return
        setReward(r)
        if (fresh) play(r.badges.length || r.levelUp ? 'cheer' : 'clink')
      })
    return () => {
      cancelled = true
    }
  }, [bottleId, fresh])

  // An extra. If it does not load, the explanation is still the point.
  if (!reward) return null

  return (
    <div className="folder unfold">
      {fresh && (reward.badges.length > 0 || reward.levelUp) && <Confetti />}
      <div className="folder-body gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[15px] font-medium text-muted">
            {reward.lines.map((l) => (
              <span key={l.label}>
                {l.label} <b className="text-ink">+{l.points}</b>
              </span>
            ))}
          </div>
          <span className="pop flex-shrink-0 rounded-full border-2 border-ink bg-amber px-3 py-1 text-[18px] font-extrabold text-ink">
            +{reward.points}
          </span>
        </div>

        {reward.levelUp && (
          <div className="flex flex-col items-center gap-2.5 text-center">
            <div className="pop h-[148px] w-[148px] overflow-hidden rounded-[34px] border-[3px] border-ink bg-folder">
              <Nosey mood="sniff" level={reward.levelUp.level} />
            </div>
            <p className="text-[20px] font-extrabold leading-tight text-ink">
              You&rsquo;re now a {reward.levelUp.name}!
            </p>
            {reward.levelUp.wears && (
              <p className="text-[16px] font-medium text-muted">Nosey got {reward.levelUp.wears}.</p>
            )}
          </div>
        )}

        {reward.stamp && (
          <div className="flex items-center gap-4">
            <span className="flex flex-1 flex-col gap-1">
              <span className="text-[13px] font-semibold text-muted">{reward.film ? 'New stamp and film' : 'New stamp'}</span>
              <span className="text-[18px] font-bold leading-tight text-ink text-balance">
                Your first wine from {reward.stamp.from}
              </span>
              <span className="text-[14px] font-medium text-muted">{reward.film ? 'Tap the poster to play.' : 'It’s in your passport.'}</span>
            </span>
            {reward.film ? (
              <div className="w-[150px] flex-shrink-0">
                <Film film={reward.film} />
              </div>
            ) : (
              <div className="pop w-[130px] flex-shrink-0">
                <Stamp stamp={reward.stamp} n={0} />
              </div>
            )}
          </div>
        )}

        {reward.badges.map((b) => (
          <div key={b.key} className="flex items-center gap-3">
            <span
              className="pop flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-groundtop text-[24px]"
              aria-hidden
            >
              {b.icon}
            </span>
            <span className="flex flex-col">
              <span className="text-[13px] font-semibold text-muted">New badge</span>
              <span className="text-[17px] font-bold leading-tight text-ink">{b.name}</span>
            </span>
          </div>
        ))}

        <Link href="/badges" className="flex flex-col gap-1.5 active:opacity-70">
          <span className="flex items-baseline justify-between text-[15px] font-bold text-ink">
            <span>{reward.now.name}</span>
            <span>{reward.now.points} points</span>
          </span>
          <LevelBar at={reward.now} />
        </Link>
      </div>
    </div>
  )
}
