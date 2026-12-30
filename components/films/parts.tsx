import palette from '@/palette.json'

/** Bits of scenery that more than one film uses. Round shapes, with an ink line. */
export const c = palette.films
export const line = { stroke: c.ink, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

export const Cloud = ({ x, y, s = 1, fill = c.cloud }: { x: number; y: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0 a14 14 0 0 1 24 -8 a19 19 0 0 1 35 4 a12 12 0 0 1 1 22 H2 a9.5 9.5 0 0 1 -2 -18 Z" fill={fill} />
)

/** A splash of drops round 0, 0. */
export const Splash = ({ fill }: { fill: string }) => (
  <g fill={fill} {...line} strokeWidth="3">
    <path d="M-62 8 Q-58 -22 -44 -28 Q-40 -8 -30 -4 Q-30 -44 -14 -56 Q-6 -28 0 -12 Q8 -40 24 -52 Q32 -24 30 -4 Q42 -12 48 -28 Q62 -16 62 8 Z" />
    <circle cx="-54" cy="-46" r="6" />
    <circle cx="50" cy="-50" r="6" />
    <circle cx="4" cy="-66" r="7" />
  </g>
)
