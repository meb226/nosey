import { redirect } from 'next/navigation'
import { Film } from '@/components/Film'
import { HomeLink } from '@/components/HomeLink'
import { LevelBar } from '@/components/LevelBar'
import { Nosey } from '@/components/Nosey'
import { currentUser } from '@/lib/auth'
import { cellarMates } from '@/lib/cellars'
import { FILM_KEYS, FILMS } from '@/lib/films'
import { LEVELS, POINTS, standing } from '@/lib/game'
import { getTastings } from '@/lib/queries'

export const dynamic = 'force-dynamic'

const WAYS = [
  ['Taste a wine and write it up', POINTS.tasted],
  ['Each rating on target', POINTS.onTarget],
  ['Extra if it’s your sure thing', POINTS.sure],
  ['Each rating one step away', POINTS.close],
  [`Each flavor word, up to ${POINTS.maxWords} a wine`, POINTS.word],
] as const

export default async function Badges() {
  const user = await currentUser()
  if (!user) redirect('/')
  const me = standing(await getTastings(user.id))
  const mates = await Promise.all(
    (await cellarMates(user.groupId, user.id)).map(async (m) => ({
      ...m,
      at: standing(await getTastings(m.id)),
    })),
  )
  const earned = me.badges.filter((b) => b.earned).length

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-6 px-5 pb-6 pt-3">
        <HomeLink />
        <div className="flex items-center gap-4">
          <div className="h-[104px] w-[104px] flex-shrink-0 overflow-hidden rounded-[24px] border-[3px] border-ink bg-folder">
            <Nosey level={me.level} />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-sub">
              Level {me.level}
            </span>
            <h1 className="text-[30px] font-extrabold leading-[1.04] tracking-[-0.026em] text-headline">
              {me.name}
            </h1>
          </div>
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
            Nosey&rsquo;s wardrobe
          </h2>
          <ul className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
            {LEVELS.map((l, i) => {
              const open = i < me.level
              return (
                <li key={l.name} className="flex w-[96px] flex-shrink-0 flex-col gap-1.5">
                  <div
                    className={`h-[96px] w-[96px] overflow-hidden rounded-[22px] border-2 border-ink ${
                      open ? 'bg-folder' : 'bg-white/40 [&>svg]:opacity-60 [&>svg]:brightness-0'
                    }`}
                  >
                    <Nosey level={i + 1} />
                  </div>
                  <span className="text-[14px] font-bold leading-tight text-ink">{l.name}</span>
                  <span className="text-[13px] font-medium text-sub">
                    {open ? 'Unlocked' : `${l.from} points`}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-headline">Films</h2>
          {me.films.length > 0 && (
            <ul className="grid grid-cols-2 items-start gap-2.5">
              {me.films.map((k) => (
                <li key={k}>
                  <Film film={k} />
                </li>
              ))}
            </ul>
          )}
          {/* One line for the lot, so it reads as places to go and not a set to finish. */}
          {me.films.length < FILM_KEYS.length && (
            <p className="p-3 text-[14px] font-medium leading-snug text-sub rounded-xl border-2 border-dashed border-sub">
              Write up a wine from any of these to unlock its film: {FILM_KEYS.filter((k) => !me.films.includes(k)).map((k) => FILMS[k].country).join(', ')}.
            </p>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-headline">
            Your skills
          </h2>
          <div className="folder">
            <ul className="folder-body gap-3">
              {me.skills.map((s) => (
                <li key={s.key} className="flex items-center justify-between gap-3">
                  <span className="text-[16px] font-bold text-ink">{s.label}</span>
                  <span className="flex items-center gap-1.5">
                    <span className="mr-1 text-[14px] font-medium text-muted">
                      {s.times} on target
                    </span>
                    {[1, 2, 3].map((n) => (
                      <span
                        key={n}
                        className="h-4 w-4 rounded-full border-2 border-ink"
                        style={{ background: n <= s.stars ? s.color : 'transparent' }}
                        aria-hidden
                      />
                    ))}
                  </span>
                </li>
              ))}
              <li className="border-t-2 border-hairline pt-3 text-[14px] font-medium text-muted">
                Dots fill at 1, 3 and 8 times on target.
              </li>
            </ul>
          </div>
        </section>

        {mates.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-headline">
              In your cellar
            </h2>
            <ul className="flex flex-col gap-2.5">
              {mates.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center gap-3 rounded-xl border-2 border-ink bg-white p-2.5"
                >
                  <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-[13px] border-2 border-ink bg-folder">
                    <Nosey level={m.at.level} />
                  </div>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[16px] font-bold text-ink">{m.display_name}</span>
                    <span className="text-[14px] font-medium text-muted">
                      {m.at.name} · {m.at.points} points
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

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
