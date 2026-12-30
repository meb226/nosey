import Link from 'next/link'
import { redirect } from 'next/navigation'
import { claimableProfiles, currentUser, pendingIdentity } from '@/lib/auth'
import { emailEnabled } from '@/lib/email'
import { waitingFor } from '@/lib/emailCode'
import { googleEnabled } from '@/lib/google'
import { sql } from '@/lib/db'
import { requestsFor } from '@/lib/friends'
import { nextUp, standing } from '@/lib/game'
import { getTastings } from '@/lib/queries'
import { LevelBar } from '@/components/LevelBar'
import { Logo } from '@/components/Logo'
import { SignIn } from '@/components/SignIn'
import { GoogleSignIn } from '@/components/GoogleSignIn'
import { SignOut } from '@/components/SignOut'
import { SoundToggle } from '@/components/SoundToggle'
import { WhichCellar } from '@/components/WhichCellar'
import { AXES } from '@/lib/axes'

export const dynamic = 'force-dynamic'

type Recent = {
  id: string
  number: number
  focus: string | null
  module: string | null
  wine: string | null
  bottles: number
  mine: number
  owed: number
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ signin?: string | string[] }>
}) {
  const user = await currentUser()
  if (!user) {
    if (!googleEnabled()) return <SignIn />
    const { signin } = await searchParams
    const who = signin ? null : await pendingIdentity()
    if (!who) {
      return (
        <GoogleSignIn
          problem={typeof signin === 'string' ? signin : undefined}
          email={emailEnabled()}
          waiting={signin ? undefined : await waitingFor()}
        />
      )
    }
    if (who.invite) redirect(`/join/${who.invite}`)
    return (
      <WhichCellar email={who.email} suggestedName={who.name} profiles={await claimableProfiles()} />
    )
  }

  // Everything counted here is this group's. Before scoping existed these were
  // three unqualified counts over the whole database.
  const [counts] = (await sql`
    select
      (select count(*)::int
         from bottles b join sessions s on s.id = b.session_id
        where s.group_id = ${user.groupId}) as bottles,
      (select count(*)::int
         from notes n
         join bottles b on b.id = n.bottle_id
         join sessions s on s.id = b.session_id
        where s.group_id = ${user.groupId} and n.user_id = ${user.id} and n.favourite) as favourites,
      (select count(*)::int from sessions where group_id = ${user.groupId}) as sessions,
      (select count(*)::int from memberships where group_id = ${user.groupId}) as members
  `) as { bottles: number; favourites: number; sessions: number; members: number }[]

  const recent = (await sql`
    select s.id, s.number, s.focus, s.module,
           -- A one-bottle session has no comparison to name it, so the wine does.
           (
             select nullif(concat_ws(' ', b3.producer, b3.wine), '')
             from bottles b3
             where b3.session_id = s.id
             order by b3.position
             limit 1
           ) as wine,
           count(distinct b.id)::int as bottles,
           count(distinct b.id) filter (where n.user_id = ${user.id})::int as mine,
           -- How many notes the rest of the group still owe across this
           -- session. Counting people-times-bottles rather than "has anyone
           -- else written", which went quiet as soon as the first of them did.
           (
             select count(*)::int
             from memberships m
             cross join bottles b2
             where m.group_id = ${user.groupId}
               and m.user_id <> ${user.id}
               and b2.session_id = s.id
               and not exists (
                 select 1 from notes n2 where n2.bottle_id = b2.id and n2.user_id = m.user_id
               )
           ) as owed
    from sessions s
    left join bottles b on b.session_id = s.id
    left join notes n on n.bottle_id = b.id
    where s.group_id = ${user.groupId}
    group by s.id
    order by s.created_at desc
    limit 3
  `) as Recent[]

  const me = standing(await getTastings(user.id))
  const asking = googleEnabled() ? (await requestsFor(user)).length : 0

  const stats = [
    { n: counts.bottles, label: counts.bottles === 1 ? 'bottle' : 'bottles' },
    { n: counts.favourites, label: counts.favourites === 1 ? 'favorite' : 'favorites' },
    { n: counts.sessions, label: counts.sessions === 1 ? 'session' : 'sessions' },
  ]

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-5 px-5 pb-6 pt-11">
        <div className="flex flex-col gap-3">
          <Logo small level={me.level} />
          <p className="text-[16px] font-semibold text-sub text-pretty">
            Hi, {user.displayName}. What are you drinking?
          </p>
        </div>

        <Link
          href="/badges"
          className="flex flex-col gap-2 rounded-xl border-2 border-ink bg-white px-3 py-3 active:bg-hairline"
        >
          <span className="flex items-baseline justify-between gap-3">
            <span className="text-[18px] font-extrabold tracking-[-0.02em]">{me.name}</span>
            <span className="text-[14px] font-bold">{me.points} points</span>
          </span>
          <LevelBar at={me} />
          {nextUp(me, 1).map((b) => (
            <span key={b.key} className="text-[15px] font-medium leading-snug text-ink">
              Try for <b>{b.name}</b> {b.icon}: {b.how.toLowerCase()}
              {b.need > 1 && ` (${b.have} of ${b.need})`}
            </span>
          ))}
          <span className="text-[14px] font-bold underline">
            {me.badges.filter((b) => b.earned).length} of {me.badges.length} badges
          </span>
        </Link>

        <div className="flex gap-2">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-1 flex-col gap-px rounded-xl border-2 border-ink bg-white px-3 py-2.5"
            >
              <span className="text-[24px] font-extrabold leading-tight tracking-[-0.03em]">
                {s.n}
              </span>
              <span className="text-[12px] font-semibold text-muted">{s.label}</span>
            </div>
          ))}
        </div>

        <Link href="/session/new" className="btn flex items-center justify-center">
          Taste a wine
        </Link>

        {recent.length > 0 && (
          <div className="flex flex-col gap-2.5">
            <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-sub">
              Recent
            </span>
            {recent.map((s, i) => (
              <Link
                key={s.id}
                href={`/session/${s.id}/${s.mine < s.bottles ? 'taste' : 'learn'}`}
                className="folder flex items-center gap-2.5 bg-folder px-3.5 py-3.5 text-white active:bg-folderopen"
              >
                <span
                  className="chip"
                  style={{ background: AXES[i % AXES.length].chip }}
                  aria-hidden
                />
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="truncate text-[16px] font-bold tracking-[-0.012em]">
                    {s.focus || s.wine || s.module || `Session ${s.number}`}
                  </span>
                  <span className="text-[13px] font-medium text-onfoldermuted">
                    {sessionLine(s, counts.members > 1)}
                  </span>
                </span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <polyline points="9 6 15 12 9 18" />
                </svg>
              </Link>
            ))}
          </div>
        )}

        <Link href="/cellar" className="btn-quiet flex items-center justify-center">
          My cellar
        </Link>
        <Link href="/passport" className="btn-quiet flex items-center justify-center">
          My passport{me.stamps.length > 0 && ` · ${me.stamps.length} ${me.stamps.length === 1 ? 'stamp' : 'stamps'}`}
        </Link>
        <Link href="/badges" className="btn-quiet flex items-center justify-center">
          My badges
        </Link>
        {googleEnabled() && (
          <Link href="/friends" className="btn-quiet flex items-center justify-center">
            My friends{asking > 0 && ` · ${asking} waiting for you`}
          </Link>
        )}

        <SoundToggle />
        <SignOut as={user.email ?? user.displayName} />
      </div>
      <div className="flex-1" />
    </main>
  )
}

/**
 * Surfaces the hold-off rule outside the learn screen. Your own outstanding
 * notes come first, because that is the thing only you can fix.
 */
function sessionLine(s: Recent, shared: boolean): string {
  const base = `Session ${s.number}`
  if (s.bottles === 0) return base
  if (s.mine < s.bottles) return `${base} · ${s.bottles - s.mine} left to write`
  if (!shared) return `${base} · written`
  if (s.owed > 0) return `${base} · still waiting on the others`
  return `${base} · everyone has written`
}
