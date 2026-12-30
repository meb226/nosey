import type { Sound } from './sound'

/**
 * A short film for each of these countries, and one more for everywhere else,
 * unlocked by the first wine you write up from there. One per country and never
 * for a number of wines, so there is nothing to gain from having more. The
 * drawings are in components/films and the motion is in app/films.css.
 */
export const FILMS = {
  france: {
    match: ['france'],
    country: 'France',
    place: 'Paris, France',
    story: 'At a café by the Eiffel Tower, Nosey sniffs a very ripe cheese. His glasses fog up and he slides under the table.',
    sounds: [[0, 'clink'], [1000, 'pop'], [2350, 'sniff'], [4750, 'slide']],
  },
  italy: {
    match: ['italy', 'italia'],
    country: 'Italy',
    place: 'Pisa, Italy',
    story: 'A pigeon on the Leaning Tower drops a feather on Nosey’s nose. He sneezes so hard that the tower leans the other way.',
    sounds: [[0, 'clink'], [2500, 'sniff'], [3080, 'sniff'], [3750, 'sneeze'], [3950, 'slide']],
  },
  spain: {
    match: ['spain', 'españa', 'espana'],
    country: 'Spain',
    place: 'Barcelona, Spain',
    story: 'By the Sagrada Família, Nosey gets caught in a tomato fight and comes out much redder.',
    sounds: [[0, 'clink'], [980, 'splat'], [1600, 'splat'], [2220, 'splat'], [2840, 'splat'], [3460, 'splat'], [4080, 'splat']],
  },
  portugal: {
    match: ['portugal'],
    country: 'Portugal',
    place: 'Porto, Portugal',
    story: 'Nosey rides a barrel down a steep hill in Porto. He crashes into more barrels and ends up wearing one.',
    sounds: [[0, 'clink'], [1300, 'slide'], [3200, 'thud'], [3350, 'thud'], [4800, 'pop']],
  },
  germany: {
    match: ['germany', 'deutschland'],
    country: 'Germany',
    place: 'The Mosel, Germany',
    story: 'Nosey slides down a steep vineyard, picks up some grapes and splashes into the river.',
    sounds: [[0, 'clink'], [1300, 'slide'], [2400, 'pop'], [3400, 'splash'], [5600, 'pop']],
  },
  usa: {
    match: ['united states', 'united states of america', 'usa', 'us', 'america', 'california'],
    country: 'the United States',
    place: 'California, USA',
    story: 'Nosey rolls out of the fog by the Golden Gate Bridge and bumps into a redwood. A giant cone lands on his head.',
    sounds: [[0, 'clink'], [900, 'slide'], [2580, 'thud'], [4250, 'thud'], [4500, 'cheer']],
  },
  argentina: {
    match: ['argentina'],
    country: 'Argentina',
    place: 'Buenos Aires, Argentina',
    story: 'By moonlight, Nosey tangos with a bottle in a hat. It dips him too far and he spills.',
    sounds: [[0, 'clink'], [700, 'step'], [1900, 'step'], [3300, 'step'], [4000, 'slide'], [4850, 'splash']],
  },
  australia: {
    match: ['australia'],
    country: 'Australia',
    place: 'Sydney, Australia',
    story: 'By the Opera House, a kangaroo pops Nosey into her pouch and hops off with him.',
    sounds: [[0, 'clink'], [1000, 'step'], [1700, 'step'], [2400, 'step'], [3500, 'pop'], [4550, 'thud'], [5200, 'step']],
  },
  newzealand: {
    match: ['new zealand', 'nz', 'aotearoa'],
    country: 'New Zealand',
    place: 'Marlborough, New Zealand',
    story: 'Nosey admires the view while a sheep eats the whole vineyard behind him.',
    sounds: [[0, 'clink'], [900, 'munch'], [1380, 'munch'], [1860, 'munch'], [2340, 'munch'], [2820, 'munch'], [3300, 'munch'], [3780, 'munch'], [5400, 'pop']],
  },
  canada: {
    match: ['canada'],
    country: 'Canada',
    place: 'Okanagan Valley, Canada',
    story: 'Waiting in an icewine vineyard, Nosey freezes into a block of ice. A moose licks it and gets stuck.',
    sounds: [[0, 'clink'], [700, 'sniff'], [1500, 'sniff'], [2450, 'pop'], [4200, 'splat'], [4700, 'slide'], [5600, 'slide'], [6500, 'thud']],
  },
  georgia: {
    match: ['georgia', 'sakartvelo'],
    country: 'Georgia',
    place: 'Kakheti, Georgia',
    story: 'Nosey falls into a clay wine jar buried in the ground. He pops up from one jar, then another, and comes out amber.',
    sounds: [[0, 'clink'], [840, 'slide'], [1650, 'splash'], [2400, 'pop'], [3500, 'pop'], [4700, 'splash'], [5750, 'sniff']],
  },
  elsewhere: {
    match: null,
    country: 'somewhere else',
    place: 'Off the map',
    story: 'A plane drops Nosey by parachute. He misses the cross on the map, and the parachute lands on his head.',
    sounds: [[0, 'clink'], [1750, 'slide'], [2600, 'pop'], [5250, 'thud'], [5900, 'sniff']],
  },
} as const satisfies Record<string, Film>

type Film = {
  /** The country in small letters, every way people write it. Null is every country without a film. */
  match: readonly string[] | null
  /** How the badges page says it. */
  country: string
  place: string
  /** Read out in place of the picture. */
  story: string
  /** Milliseconds in, and what is heard then. The one at 0 answers the tap. */
  sounds: readonly (readonly [number, Sound])[]
}

export type FilmKey = keyof typeof FILMS

export const FILM_KEYS = Object.keys(FILMS) as FilmKey[]

/** Countries as they were typed, split up and made easy to compare. */
export const tidy = (countries: string | null) =>
  (countries ?? '')
    .split(',')
    .map((c) => c.trim().toLowerCase().replace(/\./g, '').replace(/^the /, ''))
    .filter(Boolean)

const has = (k: FilmKey, c: string) => (FILMS[k].match as readonly string[] | null)?.includes(c) ?? false

/** The films these countries unlock, however they are written. */
export function filmsFrom(countries: Iterable<string>): FilmKey[] {
  const tidied = [...countries].flatMap(tidy)
  return FILM_KEYS.filter((k) => tidied.some((c) => (FILMS[k].match ? has(k, c) : !FILM_KEYS.some((o) => has(o, c)))))
}

/** A country in someone's passport. */
export type Stamp = {
  key: string
  name: string
  /** The name as it reads after "from". */
  from: string
  /** Null for a country without a film of its own. */
  film: FilmKey | null
  /** When they first wrote one up from there. */
  at: string
}

const title = (c: string) => c.replace(/(^|[\s-])(?!(?:and|of) )\p{L}/gu, (x) => x.toUpperCase())

/** One stamp a country, from every write-up in order, oldest first. */
export function stampsFrom(tried: { country: string; at: string }[]): Stamp[] {
  const stamps = new Map<string, Stamp>()
  for (const { country, at } of tried) {
    const film = FILM_KEYS.find((k) => has(k, country)) ?? null
    const key = film ?? country
    if (stamps.has(key)) continue
    const from = film ? FILMS[film].country : country === 'netherlands' ? 'the Netherlands' : title(country)
    stamps.set(key, { key, name: from.replace(/^the /, ''), from, film, at })
  }
  return [...stamps.values()]
}
