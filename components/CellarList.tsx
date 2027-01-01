'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { WineRow, type CellarWine } from '@/components/WineRow'
import type { Loss } from '@/lib/game'

export type CellarRow = CellarWine & { bottle_id: string; session_id: string; written: boolean }

const list = (words: string[]) =>
  words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`

function whatGoes(loss: Loss | null, sharedWith: string): string {
  const out: string[] = []
  if (loss) {
    out.push(`Your note goes too, and the ${loss.points} points it earned.`)
    const also = [
      loss.badges.length > 0 &&
        `lose the ${list(loss.badges)} ${loss.badges.length === 1 ? 'badge' : 'badges'}`,
      loss.stamps.length > 0 &&
        `lose your ${list(loss.stamps)} ${loss.stamps.length === 1 ? 'stamp' : 'stamps'}${loss.films ? ` and ${loss.films === 1 ? 'its film' : 'their films'}` : ''}`,
      loss.level && `go back to ${loss.level}`,
    ].filter((x): x is string => !!x)
    if (also.length) out.push(`You’ll also ${list(also)}.`)
  }
  if (sharedWith) out.push(`It leaves the cellar for ${sharedWith} as well.`)
  out.push('You can’t undo this.')
  return out.join(' ')
}

/** The wines, and a mode for deleting them so a stray tap never can. */
export function CellarList({ rows }: { rows: CellarRow[] }) {
  const [deleting, setDeleting] = useState(false)
  const [gone, setGone] = useState<string[]>([])
  const router = useRouter()
  const left = rows.filter((r) => !gone.includes(r.bottle_id))
  if (left.length === 0) return null

  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={() => setDeleting(!deleting)}
        className="-my-1.5 min-h-[44px] self-end pl-4 text-[15px] font-bold text-sub underline active:text-headline"
      >
        {deleting ? 'Done' : 'Delete wines'}
      </button>
      {left.map((r) =>
        deleting ? (
          <Deletable
            key={r.bottle_id}
            wine={r}
            onGone={() => {
              setGone((g) => [...g, r.bottle_id])
              router.refresh()
            }}
          />
        ) : (
          <Link
            key={r.bottle_id}
            href={`/session/${r.session_id}/${r.written ? 'learn' : 'taste'}`}
            className="folder flex"
          >
            <WineRow wine={r} nudge={r.written ? undefined : 'Write your note'} />
          </Link>
        ),
      )}
    </div>
  )
}

type State =
  | { at: 'idle' | 'loading' | 'failed' }
  | { at: 'kept'; writtenBy: string }
  | { at: 'sure' | 'busy' | 'retry'; text: string }

function Deletable({ wine, onGone }: { wine: CellarRow; onGone: () => void }) {
  const [state, setState] = useState<State>({ at: 'idle' })
  const name = [wine.producer, wine.wine].filter(Boolean).join(' ') || 'this wine'
  const url = `/api/bottles/${wine.bottle_id}`

  async function ask() {
    if (state.at !== 'idle' && state.at !== 'failed') return setState({ at: 'idle' })
    setState({ at: 'loading' })
    try {
      const res = await fetch(url)
      // Someone else in the cellar got there first.
      if (res.status === 404) return onGone()
      if (!res.ok) throw new Error()
      const { writtenBy, sharedWith, loss } = await res.json()
      setState(
        writtenBy ? { at: 'kept', writtenBy } : { at: 'sure', text: whatGoes(loss, sharedWith) },
      )
    } catch {
      setState({ at: 'failed' })
    }
  }

  async function remove(text: string) {
    setState({ at: 'busy', text })
    try {
      const res = await fetch(url, { method: 'DELETE' })
      if (res.ok || res.status === 404) return onGone()
      if (res.status !== 409) throw new Error()
      setState({ at: 'kept', writtenBy: (await res.json()).writtenBy })
    } catch {
      setState({ at: 'retry', text })
    }
  }

  const button = 'min-h-[48px] flex-1 rounded-xl border-2 border-ink px-3 text-[16px] font-bold'
  return (
    <div className="flex flex-col">
      <div className="folder flex">
        <WineRow wine={wine} />
        <button
          type="button"
          onClick={ask}
          disabled={state.at === 'loading' || state.at === 'busy'}
          aria-label={`Delete ${name}`}
          className="flex w-14 flex-shrink-0 items-center justify-center bg-folderopen text-white active:bg-white active:text-ink disabled:opacity-50"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
          </svg>
        </button>
      </div>
      {state.at !== 'idle' && state.at !== 'loading' && (
        <div
          role="alert"
          ref={(el) => el?.scrollIntoView({ block: 'nearest' })}
          className="unfold mt-1.5 flex flex-col gap-3 rounded-xl border-2 border-ink bg-white px-3.5 py-3.5 text-ink"
        >
          {state.at === 'failed' && (
            <p className="text-[16px] font-semibold">That didn&rsquo;t work. Tap the trash can to try again.</p>
          )}
          {state.at === 'kept' && (
            <p className="text-[16px] font-semibold leading-snug text-pretty">
              {state.writtenBy} wrote this one up too, so it stays in the cellar.
            </p>
          )}
          {'text' in state && (
            <>
              <p className="text-[17px] font-bold leading-snug text-pretty">Delete {name}?</p>
              <p className="text-[16px] font-medium leading-snug text-pretty">{state.text}</p>
              {state.at === 'retry' && (
                <p className="text-[16px] font-bold">That didn&rsquo;t work. Try again.</p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  className={`${button} bg-ink text-white`}
                  disabled={state.at === 'busy'}
                  onClick={() => remove(state.text)}
                >
                  {state.at === 'busy' ? 'Deleting…' : 'Delete'}
                </button>
                <button
                  type="button"
                  className={button}
                  disabled={state.at === 'busy'}
                  onClick={() => setState({ at: 'idle' })}
                >
                  Keep
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
