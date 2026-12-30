import type { ReactNode } from 'react'
import { Nosey } from '@/components/Nosey'
import palette from '@/palette.json'

/** Nosey at `size`, with an ink line round him like everything else in a film. `children` go on top. */
export function Him({ x, y, size, level = 1, on, children }: { x: number; y: number; size: number; level?: number; on: boolean; children?: ReactNode }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* The outside of the glass, from Nosey.tsx, in the same frame. */}
      <svg viewBox={level > 2 ? '28 -140 1200 1200' : '150 100 956 956'}>
        <path
          d="M355 212C355 146 902 146 902 212C935 330 1003 500 1003 640C1003 830 900 940 755 985C690 1010 664 1060 664 1115V1254H589V1115C589 1060 560 1010 500 985C355 940 253 830 253 640C253 500 322 330 355 212Z"
          fill={palette.films.ink}
          stroke={palette.films.ink}
          strokeWidth={(7 * (level > 2 ? 1200 : 956)) / size}
        />
      </svg>
      <Nosey mood={on ? 'busy' : 'idle'} level={level} />
      {children}
    </svg>
  )
}
