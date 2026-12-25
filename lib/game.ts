import { place, RATED, readExplanation, type Comparison } from './explanation'
import type { Note } from './types'

/**
 * Points and badges, worked out from what is already saved, so there is
 * nothing extra to store and nothing to fall out of step.
 *
 * Two rules. Nothing is ever taken away and a miss is never mentioned: this
 * is a reason to look closer, not a mark. And nothing rewards drinking more
 * or more often, so there are no streaks, no daily goals and no badge for a
 * number of bottles. Badges are for variety and for paying attention.
 */
export const POINTS = { tasted: 10, onTarget: 5, close: 2, word: 1, maxWords: 5 } as const

export const LEVELS = [
  { name: 'New Nose', from: 0 },
  { name: 'Curious Nose', from: 50 },
  { name: 'Keen Nose', from: 150 },
  { name: 'Sharp Nose', from: 300 },
  { name: 'Trained Nose', from: 500 },
  { name: 'Golden Nose', from: 800 },
  { name: 'Legendary Nose', from: 1200 },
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

type Scored = Tasting & { onTarget: string[]; close: number; words: number }

function score(t: Tasting): Scored {
  const checks: Comparison[] = t.explanation ? readExplanation(t.explanation).structure_check : []
  const away = checks.map((c) => ({ axis: c.axis, away: place(c)?.away }))
  return {
    ...t,
    onTarget: away.filter((c) => c.away === 0).map((c) => c.axis),
    close: away.filter((c) => c.away === 1).length,
    words: new Set([...t.note.nose_words, ...t.note.palate_words]).size,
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
  have: (all: Scored[]) => number
}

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
  { key: 'old', icon: '⏳', name: 'Time traveler', how: 'Try a wine at least ten years old', need: 1, have: (a) => any(a, (t) => !!t.vintage && new Date(t.note.created_at).getFullYear() - t.vintage >= 10) },
]

export type Standing = {
  points: number
  level: number
  name: string
  /** Null at the top. */
  next: { name: string; from: number } | null
  /** How far through this level, 0 to 1. */
  progress: number
  badges: { key: string; icon: string; name: string; how: string; need: number; have: number; earned: boolean }[]
}

const worth = (t: Scored) =>
  POINTS.tasted +
  t.onTarget.length * POINTS.onTarget +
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
    badges: BADGES.map(({ have, ...b }) => {
      const n = Math.min(have(all), b.need)
      return { ...b, have: n, earned: n >= b.need }
    }),
  }
}

export const standing = (tastings: Tasting[]) => stand(tastings.map(score))

export type Reward = {
  points: number
  lines: { label: string; points: number }[]
  badges: { key: string; icon: string; name: string; how: string }[]
  /** Set when this wine is the one that moved them up. */
  levelUp: string | null
  now: Pick<Standing, 'points' | 'name' | 'next' | 'progress'>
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
      { label: `${t.close} close`, points: t.close * POINTS.close },
      { label: words === 1 ? '1 flavor word' : `${words} flavor words`, points: words * POINTS.word },
    ].filter((l) => l.points > 0),
    badges: after.badges.filter((b, k) => b.earned && !before.badges[k].earned),
    levelUp: after.level > before.level ? after.name : null,
    now: { points, name, next, progress },
  }
}
