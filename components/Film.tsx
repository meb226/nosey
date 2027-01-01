'use client'

import { useEffect, useRef, useState } from 'react'
import '@/app/films.css'
import { Argentina } from '@/components/films/Argentina'
import { Australia } from '@/components/films/Australia'
import { Austria } from '@/components/films/Austria'
import { Canada } from '@/components/films/Canada'
import { Chile } from '@/components/films/Chile'
import { Elsewhere } from '@/components/films/Elsewhere'
import { France } from '@/components/films/France'
import { Georgia } from '@/components/films/Georgia'
import { Germany } from '@/components/films/Germany'
import { Greece } from '@/components/films/Greece'
import { Hungary } from '@/components/films/Hungary'
import { Italy } from '@/components/films/Italy'
import { Lebanon } from '@/components/films/Lebanon'
import { NewZealand } from '@/components/films/NewZealand'
import { Portugal } from '@/components/films/Portugal'
import { SouthAfrica } from '@/components/films/SouthAfrica'
import { Spain } from '@/components/films/Spain'
import { UnitedStates } from '@/components/films/UnitedStates'
import { FILMS, type FilmKey } from '@/lib/films'
import { play } from '@/lib/sound'

const SCENES = {
  france: France,
  italy: Italy,
  spain: Spain,
  portugal: Portugal,
  germany: Germany,
  usa: UnitedStates,
  argentina: Argentina,
  australia: Australia,
  newzealand: NewZealand,
  canada: Canada,
  georgia: Georgia,
  chile: Chile,
  southafrica: SouthAfrica,
  austria: Austria,
  greece: Greece,
  hungary: Hungary,
  lebanon: Lebanon,
  elsewhere: Elsewhere,
} satisfies Record<FilmKey, unknown>

function Picture({ film, on = false }: { film: FilmKey; on?: boolean }) {
  const Scene = SCENES[film]
  return (
    <svg
      viewBox="0 0 360 480"
      className={`block w-full overflow-hidden ${on ? 'film-on' : ''}`}
      {...(on ? { role: 'img', 'aria-label': FILMS[film].story } : { 'aria-hidden': true })}
    >
      <g className="film-world">
        <Scene on={on} />
      </g>
    </svg>
  )
}

/** The film's sounds, for as long as `on` says it is running. A new `showing` starts them again. */
function useSounds(film: FilmKey, on: boolean, showing = 0) {
  useEffect(() => {
    // Nothing moves for anyone who asked for less motion, so nothing is heard either.
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timers = FILMS[film].sounds.filter(([at]) => at > 0).map(([at, name]) => setTimeout(play, at, name))
    return () => timers.forEach(clearTimeout)
  }, [film, on, showing])
}

const CARD = 'flex w-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-white text-left text-ink active:opacity-80'

function Place({ film }: { film: FilmKey }) {
  return <span className="border-t-2 border-ink px-3 py-2.5 text-[16px] font-bold leading-tight">{FILMS[film].place}</span>
}

/**
 * A film on its own passport page. It runs once as soon as it is there, and a tap
 * runs it again. `quiet` stops the sounds while its page is being turned away.
 */
export function PageFilm({ film, quiet = false }: { film: FilmKey; quiet?: boolean }) {
  const [showing, setShowing] = useState(1)
  useSounds(film, !quiet, showing)

  return (
    <button
      type="button"
      aria-label={`Play the film again: ${FILMS[film].place}. ${FILMS[film].story}`}
      onClick={() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        setShowing(showing + 1)
        play('clink')
      }}
      className={CARD}
    >
      {/* A new key starts it again. */}
      <Picture key={showing} film={film} on />
      <Place film={film} />
    </button>
  )
}

/** A film's poster. Tap it and it plays over the whole screen. */
export function Film({ film }: { film: FilmKey }) {
  const [playing, setPlaying] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-label={`Play the film: ${FILMS[film].place}`}
        onClick={() => {
          setPlaying(true)
          // Phones only allow sound that starts with a tap, so the first is here.
          play('clink')
        }}
        className={CARD}
      >
        <span className="relative block">
          <Picture film={film} />
          <span className="absolute bottom-2 right-2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-amber text-ink" aria-hidden>
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
              <path d="M7 4 L20 12 L7 20 Z" />
            </svg>
          </span>
        </span>
        <Place film={film} />
      </button>
      {playing && <Screen film={film} onClose={() => setPlaying(false)} />}
    </>
  )
}

function Screen({ film, onClose }: { film: FilmKey; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [showing, setShowing] = useState(1)
  const { place } = FILMS[film]
  useSounds(film, true, showing)

  useEffect(() => dialog.current?.showModal(), [])

  return (
    <dialog
      ref={dialog}
      aria-label={place}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain border-none bg-ink text-white"
    >
      <div className="flex min-h-full flex-col items-center justify-center gap-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
        {/* As big as fits with the title and buttons still on screen. */}
        <div style={{ width: 'min(100%, calc((100dvh - 190px) * 0.75))' }}>
          {/* A new key starts it again. */}
          <Picture key={showing} film={film} on />
        </div>
        <h2 className="text-[26px] font-extrabold tracking-[-0.02em]">{place}</h2>
        <div className="flex w-full max-w-md gap-2.5 px-5">
          <button
            type="button"
            onClick={() => {
              setShowing(showing + 1)
              play('clink')
            }}
            className="min-h-[50px] flex-1 rounded-xl border-2 border-white font-bold text-white active:bg-white active:text-ink motion-reduce:hidden"
          >
            Play again
          </button>
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-[50px] flex-1 rounded-xl border-2 border-white font-bold text-white active:bg-white active:text-ink">
            Done
          </button>
        </div>
      </div>
    </dialog>
  )
}
