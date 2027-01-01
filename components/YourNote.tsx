'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BottleFields, type BottleText } from '@/components/BottleFields'
import { NoteFields, type NoteExtras } from '@/components/NoteFields'
import { WordInput } from '@/components/WordInput'
import { Star } from '@/components/WineRow'
import { AXIS_BY_KEY } from '@/lib/axes'
import type { Bottle, Note } from '@/lib/types'

type Opinion = NoteExtras & { nose_words: string[]; palate_words: string[]; favourite: boolean }

const text = (v: string | number | null) => (v == null ? '' : String(v))

/** "$18" and "13.5%" are fine, and so is NV for no vintage. NaN when it is not a number. */
function amount(typed: string): number | null {
  const plain = typed.replace(/[$%,\s]/g, '')
  return !plain || /^n\.?v\.?$/i.test(plain) ? null : Number(plain)
}

/** What is wrong with the numbers, in words, or null. The server holds the same limits. */
function problem(vintage: number | null, abv: number | null, price: number | null): string | null {
  if (vintage != null && !(Number.isInteger(vintage) && vintage >= 1700 && vintage <= 2100))
    return 'Vintage should be a year, like 2021.'
  if (abv != null && !(abv >= 0 && abv < 100)) return 'ABV should be a number, like 13.5.'
  if (price != null && !(price >= 0 && price < 1_000_000)) return 'Price should be a number, like 18.50.'
  return null
}

const money = (price: number | string) => `$${Number(price).toFixed(2).replace(/\.00$/, '')}`

function Words({ label, words }: { label: string; words: string[] }) {
  if (words.length === 0) return null
  return (
    <div className="flex flex-col gap-1.5">
      <h4 className="text-[14px] font-medium text-muted">{label}</h4>
      <ul className="flex flex-wrap gap-2">
        {words.map((w) => (
          <li key={w} className="rounded-full border-2 border-hairline px-3 py-1 text-[16px] font-semibold text-ink">
            {w}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[14px] font-medium text-muted">{label}</dt>
      <dd className="break-words text-[16px] leading-snug text-ink text-pretty">{children}</dd>
    </div>
  )
}

/**
 * What they wrote, readable again. The ratings are left to the comparison above
 * or below this, and stay as first given: changing them once you have read where
 * they usually land would be copying the answer.
 */
export function YourNote({ bottle, note, isNew }: { bottle: Bottle; note: Note; isNew: boolean }) {
  // Just written, it goes under the explanation they are waiting for. Coming
  // back, it leads. Settled once, so saving an edit does not move it.
  const [last] = useState(isNew)
  const [editing, setEditing] = useState<'note' | 'wine' | null>(null)
  const done = () => setEditing(null)
  const bought = [
    bottle.price != null && money(bottle.price),
    bottle.retailer && `${bottle.price != null ? 'at' : 'At'} ${bottle.retailer}`,
  ].filter(Boolean)
  const empty =
    !note.nose_words.length && !note.palate_words.length && note.buy_again == null &&
    !note.drink_with && !note.takeaway && !bought.length && note.score == null

  return (
    <section className={`folder ${last ? 'order-last' : ''}`} aria-label="Your note">
      <div className="folder-body gap-4">
        <div className="flex min-h-[31px] items-center justify-between gap-3">
          <h3 className="eyebrow">{editing === 'wine' ? 'The wine' : 'Your note'}</h3>
          {!editing && (
            <span className="flex items-center gap-2.5 text-ink">
              {note.favourite && (
                <>
                  <Star />
                  <span className="sr-only">Favorite</span>
                </>
              )}
              {note.score != null && (
                <span className="text-[22px] font-extrabold tracking-[-0.026em]">{note.score}/10</span>
              )}
            </span>
          )}
        </div>

        {editing === 'note' && <EditNote note={note} onDone={done} />}
        {editing === 'wine' && <EditWine bottle={bottle} onDone={done} />}
        {!editing && (
          <>
            {empty && (
              <p className="text-[16px] leading-snug text-ink">Just your ratings so far.</p>
            )}
            <Words label="You smelled" words={note.nose_words} />
            <Words label="You tasted" words={note.palate_words} />
            <dl className="flex flex-col gap-3 empty:hidden">
              {note.takeaway && <Line label="Anything else">{note.takeaway}</Line>}
              {note.drink_with && <Line label="Drink it with">{note.drink_with}</Line>}
              {note.buy_again != null && (
                <Line label="Buy it again">{note.buy_again ? 'Yes' : 'No'}</Line>
              )}
              {bought.length > 0 && <Line label="Bought">{bought.join(' ')}</Line>}
            </dl>
            <div className="flex gap-2.5">
              <button type="button" className="btn-quiet" onClick={() => setEditing('note')}>
                Edit note
              </button>
              <button type="button" className="btn-quiet" onClick={() => setEditing('wine')}>
                Fix the wine
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

/** Sends a change, then reloads the page's data so everything else agrees with it. */
function useSave(url: string, onDone: () => void) {
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  async function save(body: object) {
    setState('busy')
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => null)
    if (!res?.ok) return setState('failed')
    router.refresh()
    onDone()
  }
  return { state, save }
}

function SaveRow({ state, wrong, onCancel }: { state: string; wrong?: string | null; onCancel: () => void }) {
  const message = wrong || (state === 'failed' && 'That didn’t save. Nothing is lost, so try again.')
  return (
    <div className="flex flex-col gap-2.5">
      {message && (
        <p role="alert" className="text-[15px] font-bold text-ink">
          {message}
        </p>
      )}
      <div className="flex gap-2.5">
        {/* Keeps the field focused through the tap: a word still being typed would
            otherwise move this button out from under the finger as it lands. */}
        <button className="btn" disabled={state === 'busy'} onMouseDown={(e) => e.preventDefault()}>
          {state === 'busy' ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className="btn-quiet" disabled={state === 'busy'} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  )
}

function EditNote({ note, onDone }: { note: Note; onDone: () => void }) {
  const [value, setValue] = useState<Opinion>({
    nose_words: note.nose_words,
    palate_words: note.palate_words,
    score: note.score,
    buy_again: note.buy_again,
    drink_with: note.drink_with ?? '',
    takeaway: note.takeaway ?? '',
    favourite: note.favourite,
  })
  const latest = useRef(value)
  latest.current = value
  const change = (next: Partial<Opinion>) => setValue((v) => ({ ...v, ...next }))
  const { state, save } = useSave('/api/notes', onDone)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    // A word still in the box is only added when the box loses focus.
    ;(document.activeElement as HTMLElement | null)?.blur()
    await new Promise((r) => setTimeout(r))
    const { drink_with, takeaway, ...rest } = latest.current
    void save({
      ...rest,
      bottle_id: note.bottle_id,
      drink_with: drink_with.trim() || null,
      takeaway: takeaway.trim() || null,
    })
  }

  return (
    <form onSubmit={submit} className="unfold flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span className="eyebrow">Nose</span>
        <WordInput
          words={value.nose_words}
          onChange={(nose_words) => change({ nose_words })}
          placeholder="What did you smell?"
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="eyebrow">Palate</span>
        <WordInput
          words={value.palate_words}
          onChange={(palate_words) => change({ palate_words })}
          placeholder="What did you taste?"
        />
      </div>
      <button
        type="button"
        aria-pressed={value.favourite}
        className="opt"
        style={value.favourite ? { background: AXIS_BY_KEY.sweetness.fill } : undefined}
        onClick={() => change({ favourite: !value.favourite })}
      >
        <span>Favorite</span>
        <Star className={value.favourite ? '' : 'opacity-25'} />
      </button>
      <NoteFields value={value} onChange={change} />
      <p className="text-[15px] font-medium leading-snug text-muted text-pretty">
        Your ratings stay as you first tasted them.
      </p>
      <SaveRow state={state} onCancel={onDone} />
    </form>
  )
}

function EditWine({ bottle, onDone }: { bottle: Bottle; onDone: () => void }) {
  const [value, setValue] = useState<BottleText>({
    producer: text(bottle.producer),
    wine: text(bottle.wine),
    grape: text(bottle.grape),
    region: text(bottle.region),
    country: text(bottle.country),
    vintage: text(bottle.vintage),
    abv: bottle.abv == null ? '' : String(Number(bottle.abv)),
    price: text(bottle.price),
    retailer: text(bottle.retailer),
  })
  const [wrong, setWrong] = useState<string | null>(null)
  const { state, save } = useSave(`/api/bottles/${bottle.id}`, onDone)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const [vintage, abv, price] = [amount(value.vintage), amount(value.abv), amount(value.price)]
    const bad =
      !value.producer.trim() && !value.wine.trim()
        ? 'Give it a producer or a name.'
        : problem(vintage, abv, price)
    setWrong(bad)
    if (bad) return
    const words = (v: string) => v.trim() || null
    void save({
      producer: words(value.producer),
      wine: words(value.wine),
      grape: words(value.grape),
      region: words(value.region),
      country: words(value.country),
      retailer: words(value.retailer),
      vintage,
      abv,
      price,
    })
  }

  return (
    <form onSubmit={submit} className="unfold flex flex-col gap-4">
      <BottleFields value={value} onChange={(next) => setValue((v) => ({ ...v, ...next }))} />
      <p className="text-[15px] font-medium leading-snug text-muted text-pretty">
        Changing anything but the price or retailer has Nosey look the wine up again, so
        your points for it can change too.
      </p>
      <SaveRow state={state} wrong={wrong} onCancel={onDone} />
    </form>
  )
}
