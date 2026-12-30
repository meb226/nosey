import { Flag } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

/** One round block of a column, its top left at x and y. */
const Drum = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <>
    <path d={`M${x} ${y} H${x + 80} V${y + h} H${x} Z`} fill={c.stone} {...line} />
    <path d={`M${x + 54} ${y + 2} H${x + 78} V${y + h - 2} H${x + 54} Z`} fill={c.stoneshade} />
    <path d={`M${x + 16} ${y + 5} V${y + h - 5} M${x + 32} ${y + 5} V${y + h - 5} M${x + 48} ${y + 5} V${y + h - 5} M${x + 64} ${y + 5} V${y + h - 5}`} stroke={c.clay} strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" />
  </>
)

const Capital = ({ x, y }: { x: number; y: number }) => (
  <>
    <path d={`M${x + 4} ${y + 34} Q${x - 4} ${y + 18} ${x - 12} ${y + 12} H${x + 92} Q${x + 84} ${y + 18} ${x + 76} ${y + 34} Z`} fill={c.stone} {...line} />
    <path d={`M${x + 16} ${y + 32} Q${x + 14} ${y + 20} ${x + 6} ${y + 16} M${x + 40} ${y + 32} V${y + 17} M${x + 64} ${y + 32} Q${x + 66} ${y + 20} ${x + 74} ${y + 16}`} fill="none" {...line} strokeWidth="3" />
    <path d={`M${x - 14} ${y} H${x + 94} V${y + 13} H${x - 14} Z`} fill={c.stone} {...line} />
  </>
)

/** The temple at Baalbek. There is a gap in the row, and he is about the right size. */
export function Lebanon({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.sky} />
      <circle cx="70" cy="58" r="30" fill={c.sun} />
      <Cloud x={186} y={50} s={1.2} />
      <path d="M-20 280 Q40 200 110 214 Q170 178 230 212 Q300 180 390 270 V320 H-20 Z" fill={c.far} {...line} />
      <path d="M110 214 Q140 194 170 193 Q200 194 230 212 Q214 210 204 220 Q190 208 174 220 Q158 208 144 220 Q130 210 110 214 Z" fill={c.white} {...line} strokeWidth="3" />
      <path d="M-10 296 Q90 272 190 290 T370 282 V360 H-10 Z" fill={c.vines} {...line} />

      {/* A cedar, and the flag with another on it. */}
      <path d="M126 316 V268 H136 V316 Z" fill={c.bark} {...line} />
      <path d="M92 300 Q110 286 131 288 Q152 286 170 300 Q150 306 131 303 Q112 306 92 300 Z M100 280 Q114 266 131 268 Q148 266 162 280 Q146 286 131 283 Q116 286 100 280 Z M110 260 Q120 246 131 240 Q142 246 152 260 Q142 266 131 263 Q120 266 110 260 Z" fill={c.green} {...line} strokeWidth="3" />
      <Flag x={222} y={306} tall={106} patches={[[0, 1, 0, 0.25, c.red], [0, 1, 0.25, 0.75, c.white], [0, 1, 0.75, 1, c.red]]}>
        <path d="M27 10 L32 16 H30 L35 21 H32 L36 25 H29 V28 H25 V25 H18 L22 21 H19 L24 16 H22 Z" fill={c.green} />
      </Flag>
      <path d="M-10 344 H370 V490 H-10 Z" fill={c.hill} {...line} />

      <path d="M-10 436 H370 V490 H-10 Z" fill={c.stone} {...line} />
      <path d="M-10 458 H370 M60 438 V456 M190 438 V456 M300 438 V456 M110 460 V488 M250 460 V488" stroke={c.stoneshade} strokeWidth="4" />
      {[16, 264].map((x) => (
        <g key={x}>
          {[184, 247, 310, 373].map((y) => <Drum key={y} x={x} y={y} h={63} />)}
          <Capital x={x} y={150} />
        </g>
      ))}

      <path d="M130 420 H230 V438 H130 Z" fill={c.stone} {...line} />
      <g className="lb-him" style={{ transformOrigin: '180px 422px' }}>
        <Him x={112} y={288} size={136} on={on} />
      </g>
      <g className="lb-drum1"><Drum x={140} y={240} h={57} /></g>
      <g className="lb-drum2"><Drum x={140} y={184} h={56} /></g>
      <g className="lb-top"><Capital x={140} y={150} /></g>
      <g className="lb-beam">
        <path d="M-10 118 H370 V150 H-10 Z" fill={c.stone} {...line} />
        <path d="M-10 106 H370 V120 H-10 Z" fill={c.stoneshade} {...line} />
        <path d="M20 134 h.1 M60 134 h.1 M100 134 h.1 M140 134 h.1 M180 134 h.1 M220 134 h.1 M260 134 h.1 M300 134 h.1 M340 134 h.1" stroke={c.clay} strokeWidth="13" strokeLinecap="round" />
      </g>
      <g className="lb-bird">
        <path d="M168 104 V92 M180 104 V92" {...line} strokeWidth="3" />
        <path d="M146 88 L122 82 L132 96 Q150 102 174 98 Q198 92 194 70 Q206 72 210 68 Q202 62 194 62 Q184 52 174 62 Q168 78 146 88 Z" fill={c.pigeon} {...line} />
        <circle cx="185" cy="66" r="3" fill={c.ink} />
        <path d="M144 88 Q160 94 172 82" fill="none" {...line} strokeWidth="3" />
      </g>
      {[1, 2, 3].map((n) => (
        <g key={n} className={`lb-dust lb-dust${n}`} fill={c.cream} {...line} strokeWidth="3">
          <path d="M106 420 Q90 420 92 406 Q98 394 110 400 Q122 394 126 408 Q128 420 114 420 Z M254 420 Q270 420 268 406 Q262 394 250 400 Q238 394 234 408 Q232 420 246 420 Z" />
        </g>
      ))}
    </>
  )
}
