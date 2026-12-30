import { Flag, across } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

const Plate = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="25" fill={c.white} {...line} />
    <circle r="16" fill="none" stroke={c.blue} strokeWidth="4" strokeDasharray="6 4" />
    <circle r="5" fill={c.blue} />
  </g>
)

/** Where each plate lands, and which side it comes from. */
const PLATES = [[60, 440, 1], [296, 432, -1], [86, 384, 1], [272, 456, -1], [40, 466, 1]] as const

/** Santorini. Dinner went well, so everyone is breaking the plates. */
export function Greece({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <circle cx="62" cy="64" r="32" fill={c.sun} />
      <Cloud x={118} y={52} />
      <path d="M-10 196 H370 V360 H-10 Z" fill={c.river} />
      <path d="M-10 196 H370" {...line} />
      <path d="M-10 196 Q20 172 58 180 Q92 184 108 196 Z" fill={c.farshade} {...line} />
      <path d="M24 222 q9 -5 18 0 t18 0 M96 246 q9 -5 18 0 t18 0 M20 274 q9 -5 18 0 t18 0" fill="none" stroke={c.riverlight} strokeWidth="4" strokeLinecap="round" />

      {/* White houses down the cliff. */}
      <path d="M120 370 Q142 268 214 216 T370 130 V380 H120 Z" fill={c.clay} {...line} />
      <g fill={c.white} {...line}>
        <path d="M284 170 H374 V240 H284 Z M206 224 H292 V290 H206 Z M292 238 H374 V300 H292 Z M150 284 H232 V352 H150 Z M232 288 H374 V356 H232 Z" />
        <path d="M296 170 Q296 124 332 122 Q368 124 368 170 Z" fill={c.blue} />
        <path d="M216 224 Q216 188 246 186 Q276 188 276 224 Z" fill={c.blue} />
        <path d="M332 122 V104 M325 110 H339 M246 186 V170 M240 176 H252" strokeWidth="4" />
        <path d="M318 240 V214 Q330 202 342 214 V240 Z M238 290 V262 Q248 250 258 262 V290 Z M176 352 V322 Q188 308 200 322 V352 Z" fill={c.blue} />
      </g>
      <path d="M308 262 h16 v16 h-16 Z M344 262 h16 v16 h-16 Z M260 310 h16 v18 h-16 Z M320 310 h16 v18 h-16 Z" fill={c.navy} />
      <path transform="translate(136 72)" d="M150 284 Q136 262 154 256 Q160 242 174 252 Q190 248 188 264 Q200 276 184 284 Z" fill={c.pink} {...line} strokeWidth="3" />
      <Flag x={186} y={226} tall={134} patches={[...across(c.blue, c.white, c.blue, c.white, c.blue, c.white, c.blue, c.white, c.blue), [0, 0.37, 0, 0.555, c.blue], [0.15, 0.22, 0, 0.555, c.white], [0, 0.37, 0.22, 0.333, c.white]]} />

      <path d="M-10 350 H370 V490 H-10 Z" fill={c.stone} {...line} />
      <path d="M-10 384 L370 372 M-10 432 L370 424 M70 350 L40 490 M170 350 L166 490 M270 350 L300 490" stroke={c.stoneshade} strokeWidth="4" />

      <ellipse cx="180" cy="446" rx="62" ry="9" fill={c.stoneshade} />
      <g className="gr-him" style={{ transformOrigin: '180px 446px' }}>
        <Him x={98} y={274} size={164} on={on} foot />
        <g className="gr-hat">
          <ellipse cx="180" cy="282" rx="66" ry="13" fill={c.white} {...line} />
          <ellipse cx="180" cy="279" rx="46" ry="7.5" fill="none" stroke={c.blue} strokeWidth="4" strokeDasharray="8 5" />
        </g>
      </g>

      {PLATES.map(([x, y, side], i) => (
        <g key={x} style={{ '--from': `${side * -260}px` } as React.CSSProperties}>
          <g className="gr-plate" style={{ animationDelay: `${600 + i * 720}ms`, transformOrigin: `${x}px ${y - 14}px` }}>
            <Plate x={x} y={y - 14} />
          </g>
          <g className="gr-shards" style={{ animationDelay: `${1150 + i * 720}ms`, transformOrigin: `${x}px ${y}px` }} fill={c.white} {...line} strokeWidth="3">
            <path d={`M${x - 28} ${y + 4} l12 -16 l8 14 Z M${x - 6} ${y - 2} l6 -20 l12 16 Z M${x + 12} ${y + 6} l6 -14 l14 12 Z M${x - 10} ${y + 12} l10 -8 l10 9 Z`} />
            <path d={`M${x - 20} ${y - 2} l4 -5 M${x + 2} ${y - 10} l3 5`} stroke={c.blue} />
          </g>
        </g>
      ))}
    </>
  )
}
