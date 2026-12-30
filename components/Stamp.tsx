import { c } from '@/components/films/parts'
import type { FilmKey, Stamp as Stamped } from '@/lib/films'

/** One color line drawings, 40 square, of what each country's film shows or is known for. */
const PICTURES: Record<FilmKey, React.ReactNode> = {
  france: (
    <>
      <path d="M20 3V9M20 9C20 22 15 31 9 37M20 9C20 22 25 31 31 37M14 27H26M16 18H24M14 37C14 30 26 30 26 37" />
    </>
  ),
  italy: (
    <>
      <path d="M11 37L16 5H28L25 37ZM14 13H27M13 21H27M12 29H26M4 37H36M22 13V21M20 21V29M18 5V2M26 5V2" />
    </>
  ),
  spain: (
    <>
      <path d="M5 37V19L8 9L11 19V37M13 37V13L16 3L19 13V37M21 37V13L24 3L27 13V37M29 37V19L32 9L35 19V37M3 37H37M8 24V28M16 19V25M24 19V25M32 24V28" />
    </>
  ),
  portugal: (
    <>
      <path d="M10 6H30C35 14 35 26 30 34H10C5 26 5 14 10 6ZM7 14H33M7 26H33M16 6C13 15 13 25 16 34M24 6C27 15 27 25 24 34" />
    </>
  ),
  germany: (
    <>
      <path d="M10 37V15M18 37V15M23 37V15M31 37V15M10 24H18M23 24H31M5 37H36" />
      <path d="M9 15C9 10 13 9 14 5C15 9 19 10 19 15ZM22 15C22 10 26 9 27 5C28 9 32 10 32 15Z" />
    </>
  ),
  usa: (
    <>
      <path d="M11 6V36M29 6V36M2 28H38M2 20C6 19 9 14 11 8C15 24 25 24 29 8C31 14 34 19 38 20M8 14H14M26 14H32" />
    </>
  ),
  argentina: (
    <>
      <circle cx="20" cy="20" r="8" />
      <path d="M20 3V8M20 32V37M3 20H8M32 20H37M8 8L11.5 11.5M28.5 28.5L32 32M32 8L28.5 11.5M11.5 28.5L8 32" />
    </>
  ),
  australia: (
    <>
      <path d="M3 34H37M6 30C6 21 9 15 15 11C17 18 17 25 14 30ZM17 30C17 19 20 11 27 6C29 15 29 24 25 30ZM29 30C29 24 31 19 36 16C37 22 36 27 34 30Z" />
    </>
  ),
  newzealand: (
    <>
      <path d="M12 28C6 28 5 21 9 19C8 13 15 10 18 13C21 9 28 11 28 16C33 17 32 28 26 28ZM13 28V36M24 28V36" />
      <path d="M28 16C31 13 37 16 36 20C35 24 30 24 28 21Z" fill="currentColor" />
    </>
  ),
  canada: (
    <>
      <path d="M20 3 L23.5 10 L28 8 L27 17 L32 13 L33.5 17 L38 16 L35 22 L37 24 L28 31 L29 34 L21.5 33 V39 H18.5 V33 L11 34 L12 31 L3 24 L5 22 L2 16 L6.5 17 L8 13 L13 17 L12 8 L16.5 10 Z" fill="currentColor" strokeWidth="1" />
    </>
  ),
  georgia: (
    <>
      <path d="M14 7H26M15 7C15 11 7 15 7 22C7 30 15 33 18 38H22C25 33 33 30 33 22C33 15 25 11 25 7M9 17H31M9 27H31" />
    </>
  ),
  chile: (
    <>
      <path d="M10 37V24L8 13C2 13 1 9 5 8L10 7V2L13 6L16 2L16 8C18 12 17 18 18 21H31C35 22 35 26 34 28V37M16 37V29M28 37V29M34 22L37 20M12 10H12.1" />
    </>
  ),
  southafrica: (
    <>
      <path d="M20 3C28 3 28 10 28 13C34 22 33 35 20 35S6 22 12 13C12 10 12 3 20 3ZM20 16C26 16 27 30 20 32C13 30 14 16 20 16ZM17 10H23L20 14ZM12 37H18M22 37H28M10 18L5 27M30 18L35 27" />
    </>
  ),
  austria: (
    <>
      <path d="M20 15C28 15 28 21 25 23C31 28 31 37 20 37S9 28 15 23C12 21 12 15 20 15ZM20 15V3M16 5H24M16 9H24M20 19V33M16 26V30M24 26V30" />
    </>
  ),
  greece: (
    <>
      <path d="M6 37V22H34V37ZM10 22C10 12 15 9 20 9S30 12 30 22M20 9V2M17 5H23M16 37V30C17 26 23 26 24 30V37" />
    </>
  ),
  hungary: (
    <>
      <path d="M4 22H36C36 32 30 36 20 36S4 32 4 22ZM12 17C9 14 15 11 12 7M20 17C17 14 23 11 20 7M28 17C25 14 31 11 28 7M9 28C12 26 14 30 17 28S22 26 25 28S29 30 31 28" />
    </>
  ),
  lebanon: (
    <>
      <path d="M20 2L26 9H23L30 16H25L34 24H27L37 32H23V38H17V32H3L13 24H6L15 16H10L17 9H14Z" />
    </>
  ),
  elsewhere: (
    <>
      <path d="M20 3C22 3 23 6 23 9V15L37 24V28L23 23V31L27 35V37L20 35L13 37V35L17 31V23L3 28V24L17 15V9C17 6 18 3 20 3Z" />
    </>
  ),
}

const INKS = [c.navy, c.wine, c.leafdark, c.barkdark]
const EDGES = [
  <><circle cx="70" cy="60" r="57" /><circle cx="70" cy="60" r="51" strokeWidth="1.5" /></>,
  <><rect x="5" y="8" width="130" height="104" /><rect x="11" y="14" width="118" height="92" strokeWidth="1.5" /></>,
  <><path d="M40 4H100L134 38V82L100 116H40L6 82V38Z" /><path d="M43 11H97L127 41V79L97 109H43L13 79V41Z" strokeWidth="1.5" /></>,
  <><ellipse cx="70" cy="60" rx="67" ry="55" /><ellipse cx="70" cy="60" rx="61" ry="49" strokeWidth="1.5" /></>,
]
const LEAN = [-5, 3, -2, 6, -4]

/** The month it was first tried. The day is left off because the server can't know which day it was where they are. */
export const stampedIn = (at: string, month: 'short' | 'long' = 'short') =>
  new Date(at).toLocaleDateString('en-US', { month, year: 'numeric', timeZone: 'UTC' })

/** A country's passport stamp. `n` is its place in the passport, which sets its shape, ink and tilt. */
export function Stamp({ stamp, n }: { stamp: Stamped; n: number }) {
  return (
    <svg viewBox="0 0 140 120" className="block w-full" style={{ color: INKS[n % INKS.length], transform: `rotate(${LEAN[n % LEAN.length]}deg)` }} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        {EDGES[(n + (n >> 2)) % EDGES.length]}
        <g transform="translate(51 19)" strokeWidth="2.4">
          {PICTURES[stamp.film ?? 'elsewhere']}
        </g>
      </g>
      <g className="font-logo font-black uppercase" fill="currentColor" textAnchor="middle">
        {/* Long names shrink to stay inside the edge. */}
        <text x="70" y="81" fontSize={Math.min(17, 100 / (0.7 * stamp.name.length))}>
          {stamp.name}
        </text>
        <text x="70" y="96" fontSize="10.5">
          {stampedIn(stamp.at)}
        </text>
      </g>
    </svg>
  )
}
