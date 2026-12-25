import Link from 'next/link'
import { redirect } from 'next/navigation'
import { HomeLink } from '@/components/HomeLink'
import { Nosey } from '@/components/Nosey'
import { ShareLink } from '@/components/ShareLink'
import { currentUser } from '@/lib/auth'
import { getFriends } from '@/lib/friends'
import { standing } from '@/lib/game'
import { googleEnabled } from '@/lib/google'
import { getTastings } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function Friends() {
  const user = await currentUser()
  if (!user || !googleEnabled()) redirect('/')

  const friends = await Promise.all(
    (await getFriends(user.id)).map(async (f) => {
      const tastings = await getTastings(f.id)
      return { ...f, wines: tastings.length, at: standing(tastings) }
    }),
  )

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-5 px-5 pb-6 pt-3">
        <HomeLink />
        <h1 className="text-[32px] font-extrabold leading-[1.02] tracking-[-0.028em] text-headline">
          Friends
        </h1>
        {friends.length === 0 && (
          <p className="text-[16px] font-medium leading-relaxed text-sub text-pretty">
            Add a friend and you can look around each other&rsquo;s cellars.
          </p>
        )}
        <div className="flex flex-col gap-2.5">
          {friends.map((f) => (
            <Link
              key={f.id}
              href={`/friends/${f.id}`}
              className="folder flex items-center gap-3 bg-folder p-3 text-white active:bg-folderopen"
            >
              <span className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-[13px] border-2 border-white bg-folderopen">
                <Nosey level={f.at.level} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[17px] font-bold">{f.display_name}</span>
                <span className="text-[14px] font-medium text-onfoldermuted">
                  {f.at.name} · {f.wines} {f.wines === 1 ? 'wine' : 'wines'}
                </span>
              </span>
            </Link>
          ))}
        </div>
        <ShareLink
          endpoint="/api/friends/invite"
          label="Add a friend"
          title="Be my friend on Nosey"
          note="Send this to one friend. It works once, for two weeks, and you'll see each other's wines. They need to be on Nosey's sign-in list first."
        />
      </div>
      <div className="flex-1" />
    </main>
  )
}
