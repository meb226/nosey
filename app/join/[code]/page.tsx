import { redirect } from 'next/navigation'
import { claimableProfiles, currentUser, pendingIdentity } from '@/lib/auth'
import { alreadyJoined, findInvite, hasWines } from '@/lib/cellars'
import { emailEnabled } from '@/lib/email'
import { waitingFor } from '@/lib/emailCode'
import { googleEnabled } from '@/lib/google'
import { nameList } from '@/lib/queries'
import { GoogleSignIn } from '@/components/GoogleSignIn'
import { HomeLink } from '@/components/HomeLink'
import { JoinCellar } from '@/components/JoinCellar'
import { WhichCellar } from '@/components/WhichCellar'

export const dynamic = 'force-dynamic'

export default async function Join({ params }: { params: Promise<{ code: string }> }) {
  if (!googleEnabled()) redirect('/')
  const { code } = await params
  const user = await currentUser()
  if (user && (await alreadyJoined(code, user.groupId))) redirect('/cellar')
  const invite = await findInvite(code)

  if (!invite) {
    return <Message title="That link doesn't work">Each one is for one person. Ask for a new one.</Message>
  }

  if (!user) {
    const who = await pendingIdentity()
    // No names until they have signed in: a link can end up anywhere.
    if (!who) return <GoogleSignIn invite={code} email={emailEnabled()} waiting={await waitingFor()} />
    return (
      <WhichCellar
        email={who.email}
        suggestedName={who.name}
        profiles={await claimableProfiles(invite.groupId)}
        invite={code}
      />
    )
  }

  const names = nameList(invite.members) || 'someone'
  if (await hasWines(user.groupId)) {
    return (
      <Message title="You already have a cellar">
        This link is for sharing one cellar with {names}, but yours already has wines in it, and
        Nosey can&rsquo;t combine two yet. Nothing has changed. To see each other&rsquo;s wines,
        be friends instead: open Friends on the home screen and add them by email.
      </Message>
    )
  }
  return <JoinCellar code={code} names={names} />
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-4 px-5 pb-6 pt-3">
        <HomeLink />
        <h1 className="text-[32px] font-extrabold leading-[1.02] tracking-[-0.028em] text-headline">
          {title}
        </h1>
        <p className="text-[16px] font-medium leading-relaxed text-sub text-pretty">{children}</p>
      </div>
    </main>
  )
}
