import Link from 'next/link'
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { getBottles, getMyNotes, getSession, getTastings, pendingTasters, nameList } from '@/lib/queries'
import { standing } from '@/lib/game'
import type { Bottle } from '@/lib/types'
import { Explanation } from '@/components/Explanation'
import { HomeLink } from '@/components/HomeLink'
import { FlightNote } from '@/components/FlightNote'
import { YourNote } from '@/components/YourNote'

export const dynamic = 'force-dynamic'

const wineKey = (b: Bottle) =>
  JSON.stringify([b.id, b.producer, b.wine, b.grape, b.region, b.country, b.vintage, b.abv])

export default async function Learn({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await currentUser()
  if (!user) redirect('/')

  const session = await getSession(id, user.groupId)
  if (!session) redirect('/')

  const bottles = await getBottles(id)
  const mine = await getMyNotes(id, user.id)
  const tastings = await getTastings(user.id)
  const { level } = standing(tastings)
  const explained = new Set(tastings.filter((t) => t.explanation).map((t) => t.note.bottle_id))
  const pending = await Promise.all(
    bottles.map((b) => pendingTasters(b.id, user.groupId, user.id)),
  )

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-6 px-5 pb-6 pt-3">
        <HomeLink />
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-sub">
            Session {session.number}
            {session.module ? ` · ${session.module}` : ''}
          </span>
          {session.focus && (
            <h1 className="text-[30px] font-extrabold leading-[1.04] tracking-[-0.026em] text-headline text-pretty">
              {session.focus}
            </h1>
          )}
        </div>

        {bottles.map((b, i) => (
          <section key={b.id} className="flex flex-col gap-3.5">
            {/* Opens on the label photo. */}
            {b.label_photo_url && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={b.label_photo_url}
                alt=""
                className="mx-auto max-h-72 w-auto max-w-full rounded-xl border-2 border-ink"
              />
            )}

            <div className="flex flex-col gap-0.5">
              {bottles.length > 1 && (
                <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-sub">
                  Bottle {i + 1}
                </span>
              )}
              <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-headline text-pretty">
                {[b.producer, b.wine, b.vintage].filter(Boolean).join(' ')}
              </h2>
            </div>

            {mine.has(b.id) ? (
              <>
                {/*
                  Etiquette, not architecture. There is no gate and no 403 —
                  this line is the entire enforcement mechanism.
                */}
                {pending[i].length > 0 && (
                  <p className="rounded-xl border-2 border-ink bg-amber px-3.5 py-3 text-[15px] font-semibold leading-snug text-ink text-pretty">
                    {nameList(pending[i])}{' '}
                    {pending[i].length === 1 ? "hasn't" : "haven't"} written this one yet. Hold
                    off talking about it.
                  </p>
                )}
                <YourNote bottle={b} note={mine.get(b.id)!} isNew={!explained.has(b.id)} />
                {/* Keyed on the wine, so correcting it fetches what is now true. */}
                <Explanation key={wineKey(b)} bottleId={b.id} level={level} />
              </>
            ) : (
              <div className="folder">
                <div className="folder-body gap-3.5">
                  <p className="text-[16px] leading-relaxed text-ink text-pretty">
                    Write your note first. Reading this before you taste turns the whole thing
                    into memorization.
                  </p>
                  <Link
                    href={`/session/${id}/taste`}
                    className="btn flex items-center justify-center"
                  >
                    Write it
                  </Link>
                </div>
              </div>
            )}
          </section>
        ))}

        {bottles.length > 1 && (
          <section className="flex flex-col gap-3.5">
            <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-headline">
              Side by side
            </h2>
            <FlightNote key={bottles.map(wineKey).join()} sessionId={id} level={level} />
          </section>
        )}

        <Link href="/cellar" className="btn-quiet flex items-center justify-center">
          My cellar
        </Link>
      </div>
      <div className="flex-1" />
    </main>
  )
}
