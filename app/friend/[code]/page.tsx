import { redirect } from 'next/navigation'
import { AddFriend } from '@/components/AddFriend'
import { GoogleSignIn } from '@/components/GoogleSignIn'
import { HomeLink } from '@/components/HomeLink'
import { WhichCellar } from '@/components/WhichCellar'
import { claimableProfiles, currentUser, pendingIdentity } from '@/lib/auth'
import { findFriendInvite, getFriend } from '@/lib/friends'
import { googleEnabled } from '@/lib/google'

export const dynamic = 'force-dynamic'

export default async function FriendLink({ params }: { params: Promise<{ code: string }> }) {
  if (!googleEnabled()) redirect('/')
  const { code } = await params
  const [user, from] = [await currentUser(), await findFriendInvite(code)]

  if (from && !user) {
    const who = await pendingIdentity()
    // No name until they have signed in: a link can end up anywhere.
    if (!who) return <GoogleSignIn friend={code} />
    // They get a cellar of their own, then land back here to say yes.
    return (
      <WhichCellar email={who.email} suggestedName={who.name} profiles={await claimableProfiles()} />
    )
  }
  if (from && user && (await getFriend(user.id, from.id))) redirect(`/friends/${from.id}`)

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-5 px-5 pb-6 pt-3">
        <HomeLink />
        {from && from.id !== user?.id ? (
          <AddFriend code={code} name={from.display_name} />
        ) : (
          <>
            <h1 className="text-[32px] font-extrabold leading-[1.02] tracking-[-0.028em] text-headline">
              {from ? 'This is your link' : "That link doesn't work"}
            </h1>
            <p className="text-[16px] font-medium leading-relaxed text-sub text-pretty">
              {from
                ? 'Send it to a friend. It works for one person.'
                : 'Each one works for one person, for two weeks. Ask for a new one.'}
            </p>
          </>
        )}
      </div>
    </main>
  )
}
