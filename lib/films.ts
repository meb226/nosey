import type { Sound } from './sound'

/**
 * A short film for each country, unlocked by the first wine you write up from
 * there. One per country and never for a number of wines, so there is nothing
 * to gain from having more. The drawings are in components/films and the
 * motion is in app/films.css.
 */
export const FILMS = {
  france: {
    match: 'france',
    country: 'France',
    place: 'Paris, France',
    story: 'At a café by the Eiffel Tower, Nosey sniffs a very ripe cheese. His glasses fog up and he slides under the table.',
    sounds: [[0, 'clink'], [1000, 'pop'], [2350, 'sniff'], [4750, 'slide']],
  },
  italy: {
    match: 'italy',
    country: 'Italy',
    place: 'Pisa, Italy',
    story: 'A pigeon on the Leaning Tower drops a feather on Nosey’s nose. He sneezes so hard that the tower leans the other way.',
    sounds: [[0, 'clink'], [2500, 'sniff'], [3080, 'sniff'], [3750, 'sneeze'], [3950, 'slide']],
  },
} as const satisfies Record<string, Film>

type Film = {
  /** As game.ts tidies it, and what the badges page calls it. */
  match: string
  country: string
  place: string
  /** Read out in place of the picture. */
  story: string
  /** Milliseconds in, and what is heard then. The one at 0 answers the tap. */
  sounds: readonly (readonly [number, Sound])[]
}

export type FilmKey = keyof typeof FILMS

export const FILM_KEYS = Object.keys(FILMS) as FilmKey[]
