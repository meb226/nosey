'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useWakeLock } from '@/lib/useWakeLock'
import { WordInput } from '@/components/WordInput'
import { HomeLink } from '@/components/HomeLink'
import { InfoTag } from '@/components/InfoTag'
import { AXES, AXIS_BY_KEY } from '@/lib/axes'
import { AXIS_INFO, WORD_INFO } from '@/lib/axisInfo'
import type { Bottle } from '@/lib/types'
import { play } from '@/lib/sound'
import palette from '@/palette.json'

type Levels = Record<string, string | undefined>

const countWords = (w: string[]) =>
  w.length ? `${w.length} ${w.length === 1 ? 'word' : 'words'}` : ''

function Caret({ open }: { open: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={open ? 'rotate-180' : ''}
      aria-hidden
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      fill={filled ? 'currentColor' : 'none'}
      aria-hidden
    >
      <polygon points="12 2.6 15 9 22 9.9 17 14.7 18.2 21.6 12 18.3 5.8 21.6 7 14.7 2 9.9 9 9" />
    </svg>
  )
}

/** A low-to-high read alongside the word, so the scale is visible as well as named. */
function Pips({ index, total, selected }: { index: number; total: number; selected: boolean }) {
  return (
    <span className="flex h-3.5 items-end gap-[3px]" aria-hidden>
      {Array.from({ length: total }, (_, k) => (
        <span
          key={k}
          className="w-1 rounded-sm"
          style={{
            height: `${5 + Math.round((k / (total - 1)) * 9)}px`,
            background:
              k <= index ? palette.ink : selected ? 'rgba(36,26,43,0.3)' : palette.hairline,
          }}
        />
      ))}
    </span>
  )
}

export function TasteForm({
  bottles,
  sessionId,
  startAt,
}: {
  bottles: Bottle[]
  sessionId: string
  startAt: number
}) {
  const router = useRouter()
  const [index, setIndex] = useState(startAt)
  const [open, setOpen] = useState<string>(AXES[0].key)
  const [levels, setLevels] = useState<Levels>({})
  const [noseWords, setNoseWords] = useState<string[]>([])
  const [palateWords, setPalateWords] = useState<string[]>([])
  const [score, setScore] = useState<number | null>(null)
  const [buyAgain, setBuyAgain] = useState<boolean | null>(null)
  const [drinkWith, setDrinkWith] = useState('')
  const [takeaway, setTakeaway] = useState('')
  const [favourite, setFavourite] = useState(false)
  const [sure, setSure] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

  const bottle = bottles[index]
  const last = index === bottles.length - 1

  // Twenty minutes with the phone face-up on the table. Released on save.
  useWakeLock(!saving)

  // Pull-to-refresh reloads the page mid-note, and Home is one tap away. The
  // unfinished note is kept on this device, for this tab, until it is saved.
  const draftKey = `nosey-draft-${bottle.id}`
  const blank = AXES.filter((a) => a.kind === 'level' && !levels[a.key]).length
  const rated = AXES.filter((a) => a.kind === 'level').length - blank
  const started =
    rated > 0 || noseWords.length > 0 || palateWords.length > 0 || score != null ||
    buyAgain != null || drinkWith !== '' || takeaway !== '' || favourite

  useEffect(() => {
    try {
      const d = JSON.parse(sessionStorage.getItem(draftKey) ?? 'null')
      if (!d) return
      setLevels(d.levels)
      setNoseWords(d.noseWords)
      setPalateWords(d.palateWords)
      setScore(d.score)
      setBuyAgain(d.buyAgain)
      setDrinkWith(d.drinkWith)
      setTakeaway(d.takeaway)
      setFavourite(d.favourite)
      setSure(d.sure ?? null)
      setOpen(AXES.find((a) => a.kind === 'level' && !d.levels[a.key])?.key ?? '')
    } catch {
      // Storage blocked or a draft from an older version. Start clean.
    }
  }, [draftKey])

  useEffect(() => {
    if (!started) return
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({
          levels, noseWords, palateWords, score, buyAgain, drinkWith, takeaway, favourite,
          sure,
        }),
      )
    } catch {
      // Private mode or full. The note still saves normally.
    }
  }, [
    draftKey, started, levels, noseWords, palateWords, score, buyAgain, drinkWith, takeaway,
    favourite, sure,
  ])

  function advance(fromKey: string) {
    const i = AXES.findIndex((a) => a.key === fromKey)
    setOpen(AXES[i + 1] ? AXES[i + 1].key : '')
  }

  function reset() {
    setOpen(AXES[0].key)
    setLevels({})
    setNoseWords([])
    setPalateWords([])
    setScore(null)
    setBuyAgain(null)
    setDrinkWith('')
    setTakeaway('')
    setFavourite(false)
    setSure(null)
  }

  /** Written per bottle, on completion. Killing the tab loses at most this one. */
  async function save() {
    play('pour')
    setSaving(true)
    setError(false)
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        bottle_id: bottle.id,
        nose_intensity: levels.nose_intensity ?? null,
        sweetness: levels.sweetness ?? null,
        acidity: levels.acidity ?? null,
        tannin: levels.tannin ?? null,
        body: levels.body ?? null,
        alcohol: levels.alcohol ?? null,
        finish: levels.finish ?? null,
        nose_words: noseWords,
        palate_words: palateWords,
        score,
        buy_again: buyAgain,
        drink_with: drinkWith || null,
        favourite,
        takeaway: takeaway || null,
        sure,
      }),
    }).catch(() => null)
    if (!res?.ok) {
      setSaving(false)
      setError(true)
      return
    }
    try {
      sessionStorage.removeItem(draftKey)
    } catch {
      // Nothing was stored, so there is nothing to clear.
    }
    if (last) {
      router.push(`/session/${sessionId}/learn`)
    } else {
      reset()
      setIndex(index + 1)
      setSaving(false)
      window.scrollTo(0, 0)
    }
  }

  /** What a shut folder shows on its right, so you can see how far along you are. */
  function summary(key: string): string {
    if (key === 'nose_words') return countWords(noseWords)
    if (key === 'palate_words') return countWords(palateWords)
    if (key === 'sure') return sure ? AXIS_BY_KEY[sure].label : ''
    if (key === 'anything_else') return score != null ? `${score}/10` : ''
    return levels[key] ?? ''
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-5 px-5 pb-3 pt-3">
        <HomeLink />
        <div className="flex items-start justify-between gap-3.5">
          <div className="flex flex-col gap-2.5">
            {bottles.length > 1 && (
              <span className="self-start rounded-full bg-headline px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-groundtop">
                Bottle {index + 1} of {bottles.length}
              </span>
            )}
            <h1 className="text-[32px] font-extrabold leading-[1.04] tracking-[-0.026em] text-headline text-pretty">
              {[bottle.producer, bottle.wine].filter(Boolean).join(' ') || 'This one'}
            </h1>
            <span className="text-[15px] font-semibold text-sub">
              {[bottle.region, bottle.vintage].filter(Boolean).join(' · ')}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFavourite(!favourite)}
            aria-pressed={favourite}
            aria-label="Mark as a favorite"
            className={`flex h-[46px] w-[46px] flex-shrink-0 items-center justify-center rounded-full border-2 border-ink text-ink ${
              favourite ? 'bg-amber' : 'bg-white'
            }`}
          >
            <span key={String(favourite)} className={favourite ? 'pop' : ''}>
              <Star filled={favourite} />
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {AXES.map((axis) => {
            const isOpen = open === axis.key
            const value = summary(axis.key)
            return (
              <div key={axis.key} className="folder">
                <button
                  type="button"
                  data-open={isOpen}
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? '' : axis.key)}
                  className="folder-head"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="chip" style={{ background: axis.chip }} aria-hidden />
                    <span className="text-[15px] font-bold tracking-[-0.008em]">{axis.label}</span>
                  </span>
                  <span className="flex items-center gap-2.5">
                    <span
                      key={value}
                      className={`text-[18px] font-bold ${value ? 'pop' : ''} ${value ? 'text-onfolder' : 'text-onfoldermuted'}`}
                    >
                      {value || '—'}
                    </span>
                    <Caret open={isOpen} />
                  </span>
                </button>

                {isOpen && (
                  <div className="folder-body unfold">
                    {axis.kind === 'level' && (
                      <>
                        <InfoTag label={axis.label} text={AXIS_INFO[axis.key]} />
                        <div className="flex flex-col gap-[7px]">
                          {axis.options!.map((o, j) => {
                            const on = levels[axis.key] === o
                            return (
                              <button
                                key={o}
                                type="button"
                                aria-pressed={on}
                                className="opt"
                                style={on ? { background: axis.fill } : undefined}
                                onClick={() => {
                                  setLevels({ ...levels, [axis.key]: o })
                                  advance(axis.key)
                                }}
                              >
                                <span>{o}</span>
                                <Pips index={j} total={axis.options!.length} selected={on} />
                              </button>
                            )
                          })}
                        </div>
                      </>
                    )}

                    {axis.kind === 'words' && (
                      <>
                        <InfoTag label={axis.label} text={WORD_INFO[axis.key]} />
                        <WordInput
                          words={axis.key === 'nose_words' ? noseWords : palateWords}
                          onChange={axis.key === 'nose_words' ? setNoseWords : setPalateWords}
                          placeholder={
                            axis.key === 'nose_words' ? 'What do you smell?' : 'What do you taste?'
                          }
                        />
                        <button
                          type="button"
                          onClick={() => advance(axis.key)}
                          className="btn-quiet mt-3"
                        >
                          Next
                        </button>
                      </>
                    )}

                    {axis.kind === 'sure' && (
                      <div className="flex flex-col gap-2.5">
                        <p className="text-[16px] leading-snug text-ink text-pretty">
                          {rated > 0
                            ? 'Which rating are you surest of? It earns double if it lands on target. No harm if it doesn’t.'
                            : 'Rate something first, then come back and pick the one you’re surest of.'}
                        </p>
                        {AXES.filter((a) => a.kind === 'level' && levels[a.key]).map((a) => (
                          <button
                            key={a.key}
                            type="button"
                            aria-pressed={sure === a.key}
                            className="opt"
                            style={sure === a.key ? { background: a.fill } : undefined}
                            onClick={() => {
                              setSure(sure === a.key ? null : a.key)
                              if (sure !== a.key) advance(axis.key)
                            }}
                          >
                            <span>{a.label}</span>
                            <span className="text-muted">{levels[a.key]}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {axis.kind === 'free' && (
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-3">
                          <span className="eyebrow">Score</span>
                          <span className="flex items-center gap-2.5">
                            <button
                              type="button"
                              aria-label="Lower the score"
                              onClick={() => setScore(Math.max(1, (score ?? 8) - 1))}
                              className="h-12 w-12 rounded-[9px] border-2 border-ink bg-white text-[23px] font-bold leading-none text-ink active:bg-ink active:text-white"
                            >
                              −
                            </button>
                            <span
                              className={`min-w-[60px] text-center text-[33px] font-extrabold tracking-[-0.026em] ${
                                score == null ? 'text-empty' : 'text-ink'
                              }`}
                            >
                              {score ?? '—'}
                            </span>
                            <button
                              type="button"
                              aria-label="Raise the score"
                              onClick={() => setScore(Math.min(10, (score ?? 6) + 1))}
                              className="h-12 w-12 rounded-[9px] border-2 border-ink bg-white text-[23px] font-bold leading-none text-ink active:bg-ink active:text-white"
                            >
                              +
                            </button>
                          </span>
                        </div>

                        <div className="flex flex-col gap-2">
                          <span className="eyebrow">Buy it again</span>
                          <div className="flex gap-[7px]">
                            {[true, false].map((yes) => (
                              <button
                                key={String(yes)}
                                type="button"
                                aria-pressed={buyAgain === yes}
                                className="opt flex-1 justify-center"
                                style={buyAgain === yes ? { background: AXIS_BY_KEY.acidity.fill } : undefined}
                                onClick={() => setBuyAgain(buyAgain === yes ? null : yes)}
                              >
                                {yes ? 'Yes' : 'No'}
                              </button>
                            ))}
                          </div>
                        </div>

                        <label className="flex flex-col gap-2">
                          <span className="eyebrow">Drink it with</span>
                          <input
                            className="field min-h-[50px]"
                            value={drinkWith}
                            onChange={(e) => setDrinkWith(e.target.value)}
                            placeholder="Oysters, or anything salty"
                          />
                        </label>

                        <label className="flex flex-col gap-2">
                          <span className="eyebrow">Anything else</span>
                          <textarea
                            className="field resize-none"
                            rows={3}
                            value={takeaway}
                            onChange={(e) => setTakeaway(e.target.value)}
                            placeholder="The one thing you want to remember"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex-1" />

      {/*
        A docked bar, not a floating button: it needs an opaque backdrop or
        the folders scroll through behind it. env() padding on body clears
        the home indicator.
      */}
      <div className="sticky bottom-0 bg-ground px-5 pb-5 pt-3">
        {error && (
          <p role="alert" className="pb-2.5 text-[15px] font-bold text-ink">
            That didn&rsquo;t save. Your note is still here, so try again.
          </p>
        )}
        {/* An empty note would unlock the explanation, and it cannot be edited afterwards. */}
        {rated > 0 && blank > 0 && !error && (
          <p className="pb-2 text-center text-[14px] font-semibold text-sub">
            {blank} still to rate
          </p>
        )}
        <button className="btn" onClick={save} disabled={saving || rated === 0}>
          {saving ? 'Saving…' : last ? 'Save and check my ratings' : 'Save and pour the next'}
        </button>
      </div>
    </main>
  )
}
