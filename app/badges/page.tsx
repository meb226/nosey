import { redirect } from 'next/navigation'
import { HomeLink } from '@/components/HomeLink'
import { LevelBar } from '@/components/LevelBar'
import { currentUser } from '@/lib/auth'
import { POINTS, standing } from '@/lib/game'
import { getTastings } from '@/lib/queries'

export const dynamic = 'force-dynamic'

const WAYS = [
  ['Taste a wine and write it up', POINTS.tasted],
  ['Each rating on target', POINTS.onTarget],
  ['Each rating one step away', POINTS.close],
  [`Each flavor word, up to ${POINTS.maxWords} a wine`, POINTS.word],
] as const

export default async function Badges() {
  const user = await currentUser()
  if (!user) redirect('/')
  const me = standing(await getTastings(user.id))
  const earned = me.badges.filter((b) => b.earned).length

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-6 px-5 pb-6 pt-3">
        <HomeLink />
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-sub">
            Level {me.level}
          </span>
          <h1 className="text-[30px] font-extrabold leading-[1.04] tracking-[-0.026em] text-headline">
            {me.name}
          </h1>
        </div>

        <div className="folder">
          <div className="folder-body gap-4">
            <span className="text-[22px] font-extrabold text-ink">{me.points} points</span>
            <LevelBar at={me} />
            <ul className="flex flex-col gap-1.5 border-t-2 border-hairline pt-3.5">
              {WAYS.map(([what, points]) => (
                <li key={what} className="flex justify-between gap-3 text-[15px] font-medium text-muted">
                  {what} <b className="text-ink">+{points}</b>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-headline">
            {earned} of {me.badges.length} badges
          </h2>
          <ul className="grid grid-cols-2 gap-2.5">
            {me.badges.map((b) => (
              <li
                key={b.key}
                className={`flex flex-col gap-1 rounded-xl border-2 p-3 ${
                  b.earned ? 'border-ink bg-white' : 'border-dashed border-sub'
                }`}
              >
                <span className={`text-[28px] leading-none ${b.earned ? '' : 'opacity-40 grayscale'}`} aria-hidden>
                  {b.icon}
                </span>
                <span className="mt-1 text-[16px] font-bold leading-tight text-ink">{b.name}</span>
                <span className={`text-[14px] font-medium leading-snug ${b.earned ? 'text-muted' : 'text-sub'}`}>
                  {b.how}
                  {!b.earned && b.need > 1 && ` (${b.have} of ${b.need})`}
                </span>
                <span className="sr-only">{b.earned ? 'Earned' : 'Not yet'}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="flex-1" />
    </main>
  )
}
