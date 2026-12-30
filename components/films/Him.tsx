import type { ReactNode } from 'react'
import { Nosey } from '@/components/Nosey'
import palette from '@/palette.json'

/** The outside of the glass, from Nosey.tsx, in the same frame. */
const GLASS =
  'M355 212C355 146 902 146 902 212C935 330 1003 500 1003 640C1003 830 900 940 755 985C690 1010 664 1060 664 1115V1254H589V1115C589 1060 560 1010 500 985C355 940 253 830 253 640C253 500 322 330 355 212Z'

const c = palette.films

type Props = {
  x: number
  y: number
  size: number
  level?: number
  on: boolean
  /** Give him the rest of his stem, for standing out in the open. */
  foot?: boolean
  /** The class of a color washed over him. */
  tint?: { fill: string; className: string }
  children?: ReactNode
}

/** Nosey at `size`, with an ink line round him like everything else in a film. `children` go on top. */
export function Him({ x, y, size, level = 1, on, foot = false, tint, children }: Props) {
  const frame = level > 2 ? '28 -140 1200 1200' : '150 100 956 956'
  const [cx, r] = [x + size / 2, size * 0.2]
  return (
    <>
      {foot && (
        <g fill={c.cream} stroke={c.ink} strokeWidth="3.5">
          <ellipse cx={cx} cy={y + size * 1.03} rx={r} ry={r * 0.26} />
          <path d={`M${cx - size * 0.039} ${y + size * 0.97} V${y + size * 0.985} M${cx + size * 0.039} ${y + size * 0.97} V${y + size * 0.985}`} />
          <path d={`M${cx - size * 0.033} ${y + size * 0.97} h${size * 0.066} v${size * 0.06} h${-size * 0.066} Z`} stroke="none" />
        </g>
      )}
      <svg x={x} y={y} width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <svg viewBox={frame}>
          <path d={GLASS} fill={c.ink} stroke={c.ink} strokeWidth={(7 * (level > 2 ? 1200 : 956)) / size} />
        </svg>
        <Nosey mood={on ? 'busy' : 'idle'} level={level} />
        {tint && (
          <svg viewBox={frame}>
            <path className={tint.className} d={GLASS} fill={tint.fill} />
          </svg>
        )}
        {children}
      </svg>
    </>
  )
}
