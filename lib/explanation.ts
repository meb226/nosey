import { AXES, AXIS_BY_KEY } from './axes'

/** One rating beside where this kind of wine usually sits. Positions are derived, never stored. */
export type Comparison = {
  axis: string
  yours: string
  typical_from: string
  typical_to: string
  note: string
}

/** A page about this wine that turned up while writing the explanation. */
export type Page = { url: string; kind: 'winery' | 'review' | 'shop'; same_vintage: boolean }

export type ExplanationBody = {
  what_youre_drinking: string
  structure_check: Comparison[]
  why_it_tastes_like_this: string[]
  flavor_reflection: string[]
  /** Missing on older explanations, which marks them for rewriting; empty when nothing was found. */
  pages?: Page[]
}

/** How explanations were saved before they had a scale and bullets. */
type OldCheck = { axis: string; your_call: string; reference: string; note: string }

const list = (text: string | string[]) => (Array.isArray(text) ? text : [text])

/** Reads both shapes: an older one is still shown when rewriting it fails. */
export function readExplanation(saved: {
  what_youre_drinking: string
  structure_check: (Comparison | OldCheck)[]
  why_it_tastes_like_this: string | string[]
  flavor_reflection: string | string[]
  pages?: Page[]
}): ExplanationBody {
  return {
    ...saved,
    structure_check: saved.structure_check.map((c) => ('reference' in c ? upgrade(c) : c)),
    why_it_tastes_like_this: list(saved.why_it_tastes_like_this),
    flavor_reflection: list(saved.flavor_reflection),
  }
}

/** "medium to medium+" and "high (14%)" were free text; the scale words are in there. */
function upgrade(old: OldCheck): Comparison {
  const axis = old.axis.trim().toLowerCase().replace(/ /g, '_')
  const options = [...(AXIS_BY_KEY[axis]?.options ?? [])].sort((a, b) => b.length - a.length)
  const words = options.map((o) => o.replace('+', '\\+')).join('|')
  const found = words ? (old.reference.toLowerCase().match(new RegExp(words, 'g')) ?? []) : []
  return {
    axis,
    yours: old.your_call.trim().toLowerCase(),
    typical_from: found[0] ?? old.reference,
    typical_to: found.at(-1) ?? old.reference,
    note: old.note,
  }
}

/** Where everything falls on the axis, or null if a word is not on its scale. */
export function place(c: Comparison) {
  const options = AXIS_BY_KEY[c.axis]?.options ?? []
  const you = options.indexOf(c.yours)
  const ends = [options.indexOf(c.typical_from), options.indexOf(c.typical_to)]
  const [from, to] = [Math.min(...ends), Math.max(...ends)]
  if (you < 0 || from < 0) return null
  /** Steps outside the usual range. Nought is on target. */
  const away = Math.max(from - you, you - to, 0)
  return { steps: options.length, you, from, to, away, inside: away === 0 }
}

export const RATED = AXES.filter((a) => a.kind === 'level')
