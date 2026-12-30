import type { ReactNode } from 'react'
import palette from '@/palette.json'

const c = palette.films
const W = 54
const H = 36

/** Part of the cloth: from and to across, from and to down, all 0 to 1, and its color. */
export type Patch = readonly [number, number, number, number, string]

export const upright = (...fills: string[]): Patch[] => fills.map((f, i) => [i / fills.length, (i + 1) / fills.length, 0, 1, f])
export const across = (...fills: string[]): Patch[] => fills.map((f, i) => [0, 1, i / fills.length, (i + 1) / fills.length, f])

/** The Union Jack, small, for the corner of somebody else's flag. */
export const JACK: Patch[] = [[0, 0.5, 0.17, 0.33, c.white], [0.19, 0.31, 0, 0.5, c.white], [0, 0.5, 0.21, 0.29, c.red], [0.22, 0.28, 0, 0.5, c.red]]

/** A flag on a pole standing on x and y, rippling. `children` are drawn on top, from the cloth's top left. */
export function Flag({ x, y, tall, patches, children }: { x: number; y: number; tall: number; patches: Patch[]; children?: ReactNode }) {
  const top = y - tall + 4
  // The same wave along the top and the bottom, so the cloth keeps its height.
  const wave = (from: number, to: number, down: number) =>
    Array.from({ length: 13 }, (_, i) => {
      const at = from + ((to - from) * i) / 12
      return `${(x + at * W).toFixed(1)} ${(top + down * H - 3.5 * Math.sin(at * Math.PI * 2)).toFixed(1)}`
    })
  const cloth = (x0: number, x1: number, y0: number, y1: number) => `M${[...wave(x0, x1, y0), ...wave(x0, x1, y1).reverse()].join(' L')} Z`
  const ink = { stroke: c.ink, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

  return (
    <>
      <g className="film-flag" style={{ transformOrigin: `${x}px ${top + H / 2}px` }}>
        {patches.map(([x0, x1, y0, y1, fill], i) => (
          <path key={i} d={cloth(x0, x1, y0, y1)} fill={fill} />
        ))}
        <g transform={`translate(${x} ${top})`}>{children}</g>
        <path d={cloth(0, 1, 0, 1)} fill="none" {...ink} strokeWidth="3" />
      </g>
      <path d={`M${x} ${y} V${y - tall}`} {...ink} strokeWidth="5" />
      <circle cx={x} cy={y - tall - 3} r="5" fill={c.gold} {...ink} strokeWidth="2.5" />
    </>
  )
}
