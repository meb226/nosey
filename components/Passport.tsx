'use client'

import { useRef, useState, type TouchEvent } from 'react'
import { Film } from '@/components/Film'
import { c } from '@/components/films/parts'
import { Nosey } from '@/components/Nosey'
import { Stamp, stampedIn } from '@/components/Stamp'
import { FILMS, type FilmKey, type Stamp as Stamped } from '@/lib/films'
import { wake } from '@/lib/sound'
import palette from '@/palette.json'

const PER_PAGE = 6

/** Faint rings, like the printing on a real passport page. */
const PAPER = {
  backgroundColor: c.cream,
  backgroundImage: `repeating-radial-gradient(circle at 50% 115%, transparent 0 11px, ${c.stone} 11px 12.5px)`,
}

type Page = { stamps: Stamped[]; from: number } | { film: FilmKey } | 'cover'

/** Countries as stamps, then a page for each film they unlocked, which plays as you get to it. Turns by button, by swipe, or by tapping a stamp. */
export function Passport({ name, level, stamps }: { name: string; level: number; stamps: Stamped[] }) {
  const films = [...new Set(stamps.map((s) => s.film ?? 'elsewhere'))]
  const pages: Page[] = ['cover']
  for (let i = 0; i === 0 || i < stamps.length; i += PER_PAGE) pages.push({ stamps: stamps.slice(i, i + PER_PAGE), from: i })
  const firstFilm = pages.length
  pages.push(...films.map((film) => ({ film })))

  const book = useRef<HTMLDivElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const [at, setAt] = useState(0)
  /** The page being turned away from, until it has finished turning. */
  const [was, setWas] = useState<number | null>(null)

  function go(to: number) {
    if (to === at || !pages[to]) return
    // A film page plays by itself, and this tap or swipe is what lets it be heard.
    wake()
    // With no animation there is no end of one to clear the old page.
    setWas(matchMedia('(prefers-reduced-motion: reduce)').matches ? null : at)
    setAt(to)
  }
  const turn = (by: number) => go(at + by)
  /** From a button on the page itself, which is about to go, so the book takes the focus. */
  function jump(to: number) {
    go(to)
    book.current?.focus({ preventScroll: true })
  }

  function lift(e: TouchEvent) {
    const from = touch.current
    touch.current = null
    if (!from) return
    const x = e.changedTouches[0].clientX - from.x
    const y = e.changedTouches[0].clientY - from.y
    if (Math.abs(x) > 45 && Math.abs(x) > 2 * Math.abs(y)) turn(x < 0 ? 1 : -1)
  }

  function show(page: Page, leaving = false) {
    if (page === 'cover') {
      return <button type="button" onClick={() => turn(1)} className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-white" style={{ background: palette.folder }}>
        <span className="text-[16px] font-bold">{name}</span>
        <span className="block h-[170px] w-[170px]"><Nosey level={level} /></span>
        <span className="font-logo text-[42px] font-black leading-none">Passport</span>
        <span className="text-[15px] font-semibold">
          {stamps.length === 0 ? 'No stamps yet' : `${stamps.length} ${stamps.length === 1 ? 'country' : 'countries'}`}
        </span>
        <span className="text-[15px] font-bold underline">Open it</span>
      </button>
    }
    if ('film' in page) {
      return (
        <div className="flex h-full flex-col gap-3 p-4 text-ink" style={PAPER}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[19px] font-extrabold tracking-[-0.02em]">Film</h3>
            <button type="button" onClick={() => jump(1 + Math.floor(stamps.findIndex((s) => (s.film ?? 'elsewhere') === page.film) / PER_PAGE))} className="-my-2 min-h-[44px] pl-4 text-[15px] font-bold underline">
              Back to stamps
            </button>
          </div>
          <div className="mx-auto w-full max-w-[258px]">
            <Film film={page.film} auto quiet={leaving} />
          </div>
        </div>
      )
    }
    return (
      <div className="flex h-full flex-col gap-3 p-4 text-ink" style={PAPER}>
        <h3 className="text-[19px] font-extrabold tracking-[-0.02em]">Countries</h3>
        {page.stamps.length === 0 && (
          <p className="text-[16px] font-medium leading-snug text-pretty">
            Write up a wine and the country it came from gets stamped here.
          </p>
        )}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
          {page.stamps.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                aria-label={`${s.name}, stamped ${stampedIn(s.at, 'long')}. See the film: ${FILMS[s.film ?? 'elsewhere'].place}`}
                onClick={() => jump(firstFilm + films.indexOf(s.film ?? 'elsewhere'))}
                className="block w-full active:opacity-60"
              >
                <Stamp stamp={s} n={page.from + i} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  const forward = was !== null && at > was
  return (
    <div className="flex flex-col gap-3">
      <div
        ref={book}
        tabIndex={-1}
        role="group"
        aria-label="Passport"
        onTouchStart={(e) => {
          // A film plays on top of its page, and swipes there are not for the book.
          const film = (e.target as Element).closest('dialog')
          touch.current = film || e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }
        }}
        onTouchEnd={lift}
        className="passport relative h-[472px] touch-pan-y overflow-hidden outline-none rounded-2xl border-[3px] border-ink"
      >
        {/* Turning forward lifts the old page off the new one. Turning back lays the new one over the old. */}
        <div key={at} className={`absolute inset-0 ${was !== null && !forward ? 'leaf-back z-10' : ''}`} onAnimationEnd={(e) => e.target === e.currentTarget && setWas(null)}>
          {show(pages[at])}
        </div>
        {was !== null && (
          <div key={was} inert className={`absolute inset-0 ${forward ? 'leaf-over z-10' : ''}`} onAnimationEnd={(e) => e.target === e.currentTarget && setWas(null)}>
            {show(pages[was], true)}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-3">
        <button type="button" disabled={at === 0} onClick={() => turn(-1)} className="min-h-[48px] min-w-[92px] rounded-xl border-2 border-ink bg-white px-4 font-bold text-ink active:bg-hairline disabled:opacity-40">
          Back
        </button>
        <span aria-live="polite" className="text-[15px] font-bold text-sub">
          {at === 0 ? 'Cover' : `${at} of ${pages.length - 1}`}
        </span>
        <button type="button" disabled={at === pages.length - 1} onClick={() => turn(1)} className="min-h-[48px] min-w-[92px] rounded-xl border-2 border-ink bg-white px-4 font-bold text-ink active:bg-hairline disabled:opacity-40">
          Next
        </button>
      </div>
    </div>
  )
}
