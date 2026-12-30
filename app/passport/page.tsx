import { redirect } from 'next/navigation'
import { HomeLink } from '@/components/HomeLink'
import { Passport } from '@/components/Passport'
import { currentUser } from '@/lib/auth'
import { FILM_KEYS, FILMS } from '@/lib/films'
import { standing } from '@/lib/game'
import { getTastings } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function PassportPage() {
  const user = await currentUser()
  if (!user) redirect('/')
  const me = standing(await getTastings(user.id))

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-5 px-5 pb-6 pt-3">
        <HomeLink />
        <h1 className="text-[32px] font-extrabold leading-[1.02] tracking-[-0.028em] text-headline">Passport</h1>
        <Passport name={user.displayName} level={me.level} stamps={me.stamps} />
        {/* One line for the lot, so it reads as places to go and not a set to finish. */}
        {me.films.length < FILM_KEYS.length && (
          <p className="p-3 text-[14px] font-medium leading-snug text-sub rounded-xl border-2 border-dashed border-sub">
            Write up a wine from any of these to unlock its film: {FILM_KEYS.filter((k) => !me.films.includes(k)).map((k) => FILMS[k].country).join(', ')}.
          </p>
        )}
      </div>
      <div className="flex-1" />
    </main>
  )
}
