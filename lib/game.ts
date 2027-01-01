import { place, RATED, readExplanation, type Comparison } from './explanation'
import { filmsFrom, stampsFrom, tidy, type FilmKey, type Stamp } from './films'
import type { Note } from './types'

/**
 * Points and badges, worked out from what is already saved, so there is
 * nothing extra to store and nothing to fall out of step.
 *
 * Two rules. Nothing is ever taken away, short of deleting the wine it came
 * from, and a miss is never mentioned: this is a reason to look closer, not a
 * mark. And nothing rewards drinking more or more often, so there are no
 * streaks, no daily goals and no badge for a number of bottles. Badges are for
 * variety and for paying attention.
 */
export const POINTS = { tasted: 10, onTarget: 5, sure: 5, close: 2, word: 1, maxWords: 5 } as const

export const LEVELS = [
  { name: 'New Nose', from: 0, wears: null },
  { name: 'Curious Nose', from: 50, wears: 'a bow tie' },
  { name: 'Keen Nose', from: 150, wears: 'a beret' },
  { name: 'Sharp Nose', from: 300, wears: 'glasses' },
  { name: 'Trained Nose', from: 500, wears: 'a mustache' },
  { name: 'Golden Nose', from: 800, wears: 'a top hat' },
  { name: 'Legendary Nose', from: 1200, wears: 'a crown and sunglasses' },
] as const

/** One wine this person has written up, oldest first in every list below. */
export type Tasting = {
  note: Note
  session_id: string
  grape: string | null
  country: string | null
  vintage: number | null
  explanation: Parameters<typeof readExplanation>[0] | null
}

type Scored = Tasting & { onTarget: string[]; close: number; words: number; sure: boolean }

function score(t: Tasting): Scored {
  const checks: Comparison[] = t.explanation ? readExplanation(t.explanation).structure_check : []
  const words = [...t.note.nose_words, ...t.note.palate_words]
  const away = checks.map((c) => ({ axis: c.axis, away: place(c)?.away }))
  const onTarget = away.filter((c) => c.away === 0).map((c) => c.axis)
  return {
    ...t,
    onTarget,
    sure: !!t.note.sure && onTarget.includes(t.note.sure),
    close: away.filter((c) => c.away === 1).length,
    words: new Set(words).size,
  }
}

const names = (values: (string | null)[]) =>
  new Set(values.flatMap((v) => (v ?? '').split(',')).map((v) => v.trim().toLowerCase()).filter(Boolean))

const timesOnTarget = (all: Scored[], axis: string) =>
  all.filter((t) => t.onTarget.includes(axis)).length

/** `have` out of `need`, so a locked badge can show how close it is. */
type Badge = {
  key: string
  icon: string
  name: string
  how: string
  need: number
  /** Kept as a surprise until earned. */
  secret?: boolean
  have: (all: Scored[]) => number
}

const yearTasted = (t: Scored) => new Date(t.note.created_at).getFullYear()

/** Countries most shops are full of. Anywhere else is off the beaten path. */
const USUAL = new Set(
  'france,italy,spain,portugal,germany,united states,usa,us,argentina,chile,australia,new zealand,south africa'.split(','),
)

const any = (all: Scored[], test: (t: Scored) => boolean) => (all.some(test) ? 1 : 0)

export const BADGES: Badge[] = [
  { key: 'first', icon: '🍷', name: 'First sniff', how: 'Write up your first wine', need: 1, have: (a) => Math.min(a.length, 1) },
  { key: 'full', icon: '👃', name: 'All senses', how: 'Rate everything on one wine', need: 1, have: (a) => any(a, (t) => RATED.every((r) => t.note[r.key as keyof Note])) },
  { key: 'words', icon: '💬', name: 'Wordsmith', how: 'Write five flavor words for one wine', need: 1, have: (a) => any(a, (t) => t.words >= 5) },
  { key: 'target', icon: '🎯', name: 'Bullseye', how: 'Land five on target with one wine', need: 1, have: (a) => any(a, (t) => t.onTarget.length >= 5) },
  { key: 'acid', icon: '🍋', name: 'Acid test', how: 'Get acidity on target three times', need: 3, have: (a) => timesOnTarget(a, 'acidity') },
  { key: 'tannin', icon: '🍵', name: 'Tannin tamer', how: 'Get tannin on target three times', need: 3, have: (a) => timesOnTarget(a, 'tannin') },
  { key: 'love', icon: '⭐', name: 'Crush', how: 'Star a favorite', need: 1, have: (a) => any(a, (t) => t.note.favourite) },
  { key: 'pair', icon: '⚖️', name: 'Side by side', how: 'Compare two wines in one session', need: 1, have: (a) => (new Set(a.map((t) => t.session_id)).size < a.length ? 1 : 0) },
  { key: 'grapes', icon: '🍇', name: 'Grape hopper', how: 'Try five different grapes', need: 5, have: (a) => names(a.map((t) => t.grape)).size },
  { key: 'countries', icon: '🛂', name: 'Passport', how: 'Try wines from three countries', need: 3, have: (a) => names(a.map((t) => t.country)).size },
  { key: 'world', icon: '🌍', name: 'World tour', how: 'Try wines from eight countries', need: 8, have: (a) => names(a.map((t) => t.country)).size },
  { key: 'old', icon: '⏳', name: 'Time traveler', how: 'Try a wine at least ten years old', need: 1, have: (a) => any(a, (t) => !!t.vintage && yearTasted(t) - t.vintage >= 10) },
  { key: 'sure', icon: '🔮', name: 'Called it', how: 'Land your sure thing three times', need: 3, have: (a) => a.filter((t) => t.sure).length },
  { key: 'sweet', icon: '🍯', name: 'Sweet spot', how: 'Get sweetness on target three times', need: 3, have: (a) => timesOnTarget(a, 'sweetness') },
  { key: 'body', icon: '🥛', name: 'Heavyweight', how: 'Get body on target three times', need: 3, have: (a) => timesOnTarget(a, 'body') },
  { key: 'heat', icon: '🔥', name: 'Heat seeker', how: 'Get alcohol on target three times', need: 3, have: (a) => timesOnTarget(a, 'alcohol') },
  { key: 'finish', icon: '🏁', name: 'Strong finish', how: 'Get finish on target three times', need: 3, have: (a) => timesOnTarget(a, 'finish') },
  { key: 'food', icon: '🧀', name: 'Good company', how: 'Say what to drink it with, three times', need: 3, have: (a) => a.filter((t) => t.note.drink_with).length },
  { key: 'vocab', icon: '📚', name: 'Walking dictionary', how: 'Use thirty different flavor words', need: 30, have: (a) => names(a.flatMap((t) => [...t.note.nose_words, ...t.note.palate_words])).size },
  { key: 'explorer', icon: '🧭', name: 'Grape explorer', how: 'Try fifteen different grapes', need: 15, have: (a) => names(a.map((t) => t.grape)).size },
  { key: 'perfect', icon: '💯', name: 'Clean sweep', how: 'Land all seven on target with one wine', need: 1, have: (a) => any(a, (t) => t.onTarget.length >= RATED.length) },
  { key: 'path', icon: '🦄', name: 'Off the beaten path', how: 'Tried a wine from somewhere unusual', need: 1, secret: true, have: (a) => ([...names(a.map((t) => t.country))].some((c) => !USUAL.has(c)) ? 1 : 0) },
  { key: 'parker', icon: '🗣️', name: 'Nosey parker', how: 'Wrote ten flavor words for one wine', need: 1, secret: true, have: (a) => any(a, (t) => t.words >= 10) },
  { key: 'baby', icon: '🐣', name: 'Just hatched', how: 'Tried a wine made this year', need: 1, secret: true, have: (a) => any(a, (t) => !!t.vintage && yearTasted(t) === t.vintage) },
]

export type Standing = {
  points: number
  level: number
  name: string
  /** Null at the top. */
  next: { name: string; from: number } | null
  /** How far through this level, 0 to 1. */
  progress: number
  badges: { key: string; icon: string; name: string; how: string; need: number; have: number; secret: boolean; earned: boolean }[]
  /** The countries they have a film for. */
  films: FilmKey[]
  /** Their passport: every country they have written one up from, first one first. */
  stamps: Stamp[]
  /** Times on target for each rating. Only ever a count of what landed. */
  skills: { key: string; label: string; color: string; times: number; stars: number }[]
}

/** Times on target for one, two and three stars. */
const STARS = [1, 3, 8]

const worth = (t: Scored) =>
  POINTS.tasted +
  t.onTarget.length * POINTS.onTarget +
  (t.sure ? POINTS.sure : 0) +
  t.close * POINTS.close +
  Math.min(t.words, POINTS.maxWords) * POINTS.word

function stand(all: Scored[]): Standing {
  const points = all.reduce((sum, t) => sum + worth(t), 0)
  const level = LEVELS.findLastIndex((l) => points >= l.from)
  const next = LEVELS[level + 1] ?? null
  const { name, from } = LEVELS[level]
  return {
    points,
    level: level + 1,
    name,
    next,
    progress: next ? (points - from) / (next.from - from) : 1,
    badges: BADGES.map(({ have, secret = false, ...b }, i) => {
      const n = Math.min(have(all), b.need)
      const earned = n >= b.need
      // Blanked here, so an unearned secret never reaches the phone at all.
      if (secret && !earned) return { ...b, key: `secret${i}`, icon: '❔', name: 'Secret', how: 'You’ll know it when you get it', have: 0, secret, earned }
      return { ...b, have: n, secret, earned }
    }),
    films: filmsFrom(names(all.map((t) => t.country))),
    stamps: stampsFrom(all.flatMap((t) => tidy(t.country).map((country) => ({ country, at: t.note.created_at })))),
    skills: RATED.map((a) => {
      const times = timesOnTarget(all, a.key)
      return { key: a.key, label: a.label, color: a.chip, times, stars: STARS.filter((s) => times >= s).length }
    }),
  }
}

/** The badges closest to done, as something to try for next. */
export const nextUp = (me: Standing, count: number) =>
  me.badges
    .filter((b) => !b.earned && !b.secret)
    .sort((a, b) => b.have / b.need - a.have / a.need)
    .slice(0, count)

export const standing = (tastings: Tasting[]) => stand(tastings.map(score))

export type Reward = {
  points: number
  lines: { label: string; points: number }[]
  badges: { key: string; icon: string; name: string; how: string }[]
  /** Set when this wine is the one that moved them up. */
  levelUp: { name: string; level: number; wears: string | null } | null
  /** Set when this is their first from a country with a film. */
  film: FilmKey | null
  /** Set when this is their first from any country. */
  stamp: Stamp | null
  now: Pick<Standing, 'points' | 'name' | 'next' | 'progress'>
}

/** What deleting a wine would undo. */
export type Loss = { points: number; badges: string[]; /** Countries. */ stamps: string[]; films: number; /** Set if they would drop to it. */ level: string | null }

export function lossFor(tastings: Tasting[], bottleId: string): Loss | null {
  const rest = tastings.filter((t) => t.note.bottle_id !== bottleId)
  if (rest.length === tastings.length) return null
  const now = standing(tastings)
  const then = standing(rest)
  const kept = new Set(then.badges.filter((b) => b.earned).map((b) => b.key))
  return {
    points: now.points - then.points,
    badges: now.badges.filter((b) => b.earned && !kept.has(b.key)).map((b) => b.name),
    stamps: now.stamps.filter((s) => !then.stamps.some((x) => x.key === s.key)).map((s) => s.name),
    films: now.films.length - then.films.length,
    level: then.level < now.level ? then.name : null,
  }
}

/** What one wine added, by comparing standing with it and just before it. */
export function rewardFor(tastings: Tasting[], bottleId: string): Reward | null {
  const all = tastings.map(score)
  const i = all.findIndex((t) => t.note.bottle_id === bottleId)
  if (i < 0) return null
  const t = all[i]
  const before = stand(all.slice(0, i))
  const after = stand(all.slice(0, i + 1))
  const { points, name, next, progress } = stand(all)

  const words = Math.min(t.words, POINTS.maxWords)
  return {
    points: worth(t),
    lines: [
      { label: 'Tasted it', points: POINTS.tasted },
      { label: `${t.onTarget.length} on target`, points: t.onTarget.length * POINTS.onTarget },
      { label: 'Sure thing', points: t.sure ? POINTS.sure : 0 },
      { label: `${t.close} close`, points: t.close * POINTS.close },
      { label: words === 1 ? '1 flavor word' : `${words} flavor words`, points: words * POINTS.word },
    ].filter((l) => l.points > 0),
    badges: after.badges.filter((b, k) => b.earned && !before.badges[k].earned),
    levelUp: after.level > before.level
        ? { name: after.name, level: after.level, wears: LEVELS[after.level - 1].wears }
        : null,
    film: after.films.find((k) => !before.films.includes(k)) ?? null,
    stamp: after.stamps.find((s) => !before.stamps.some((x) => x.key === s.key)) ?? null,
    now: { points, name, next, progress },
  }
}
