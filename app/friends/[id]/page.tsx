import { redirect } from 'next/navigation'
import { HomeLink } from '@/components/HomeLink'
import { Nosey } from '@/components/Nosey'
import { RemoveFriend } from '@/components/RemoveFriend'
import { WineRow } from '@/components/WineRow'
import { currentUser } from '@/lib/auth'
import { getFriend, getFriendWines } from '@/lib/friends'
import { standing } from '@/lib/game'
import { googleEnabled } from '@/lib/google'
import { getTastings } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function FriendCellar({ params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser()
  if (!user || !googleEnabled()) redirect('/')
  const friend = await getFriend(user.id, (await params).id)
  if (!friend) redirect('/friends')

  const [wines, at] = [
    await getFriendWines(user.id, friend.id),
    standing(await getTastings(friend.id)),
  ]

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-5 px-5 pb-6 pt-3">
        <HomeLink href="/friends" label="Friends" />
        <div className="flex items-center gap-4">
          <div className="h-[88px] w-[88px] flex-shrink-0 overflow-hidden rounded-[20px] border-[3px] border-ink bg-folder">
            <Nosey level={at.level} />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="break-words text-[28px] font-extrabold leading-[1.04] tracking-[-0.026em] text-headline">
              {friend.display_name}&rsquo;s cellar
            </h1>
            <span className="text-[15px] font-semibold text-sub">
              {at.name} · {at.points} points
            </span>
          </div>
        </div>
        {wines.length === 0 && (
          <p className="text-[16px] font-medium text-sub">No wines yet.</p>
        )}
        <div className="flex flex-col gap-2.5">
          {wines.map((w) => (
            <div key={w.bottle_id} className="folder flex">
              <WineRow
                wine={w}
                nudge={w.held ? 'You have this one too. Write yours to see theirs.' : undefined}
              />
            </div>
          ))}
        </div>
        <RemoveFriend id={friend.id} name={friend.display_name} />
      </div>
      <div className="flex-1" />
    </main>
  )
}
