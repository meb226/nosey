import { across, Flag } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line, Splash } from '@/components/films/parts'

/** A vine on its stake, standing on x and y. */
const Vine = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0 V-34" {...line} stroke={c.crust} />
    <path d="M-11 -10 Q-16 -22 -8 -28 Q-2 -40 6 -30 Q16 -26 10 -14 Q4 -4 -11 -10 Z" fill={c.leaf} {...line} strokeWidth="3" />
    <circle cx="-3" cy="-14" r="3.5" fill={c.arch} />
    <circle cx="3" cy="-13" r="3.5" fill={c.arch} />
    <circle cx="0" cy="-8" r="3.5" fill={c.arch} />
  </g>
)

const HILL = (x: number) => 196 + x * 0.62

/** The Mosel, where the vineyards are steep enough to slide down. */
export function Germany({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <circle cx="182" cy="66" r="30" fill={c.sun} />
      <Cloud x={196} y={70} />
      <Cloud x={90} y={122} s={0.8} />

      {/* A castle over the far bank. */}
      <path d="M120 300 Q220 190 370 216 V360 H120 Z" fill={c.vines} {...line} />
      <path d="M196 268 Q250 238 310 250 M180 290 Q250 260 330 276 M300 232 Q330 230 366 238" fill="none" stroke={c.leafdark} strokeWidth="6" strokeLinecap="round" strokeDasharray="1 11" />
      <g transform="translate(-22 0)">
        <g {...line}>
          <path d="M262 166 H330 V222 H262 Z" fill={c.stone} />
          <path d="M284 116 H308 V222 H284 Z" fill={c.stone} />
          <path d="M278 116 L296 82 L314 116 Z" fill={c.roofs} />
          <path d="M252 176 H274 V222 H252 Z M322 168 H344 V222 H322 Z" fill={c.stoneshade} />
          <path d="M247 176 L263 148 L279 176 Z M317 168 L333 138 L349 168 Z" fill={c.roofs} />
        </g>
        <path d="M291 128 h9 v14 h-9 Z M258 186 h8 v12 h-8 Z M329 180 h8 v12 h-8 Z M288 222 v-18 a8 8 0 0 1 16 0 v18 Z" fill={c.arch} />
        <Flag x={296} y={82} tall={48} patches={across(c.ink, c.red, c.gold)} />
      </g>

      {/* A village at the water. */}
      {[[252, 312, 46], [304, 304, 50]].map(([x, y, w]) => (
        <g key={x} {...line}>
          <path d={`M${x} ${y} h${w} v52 h${-w} Z`} fill={c.cream} />
          <path d={`M${x + w / 3} ${y} v52 M${x + (w * 2) / 3} ${y} v52 M${x} ${y + 26} h${w} M${x} ${y + 26} l${w / 3} -26 M${x + w} ${y + 26} l${-w / 3} -26`} stroke={c.crust} strokeWidth="4" fill="none" />
          <path d={`M${x - 6} ${y} L${x + w / 2} ${y - 34} L${x + w + 6} ${y} Z`} fill={c.tile} />
        </g>
      ))}

      <path d="M150 362 H370 V490 H150 Z" fill={c.river} />
      <path d="M150 362 H370" {...line} />
      <path d="M286 384 q9 -6 18 0 t18 0 M320 410 q9 -6 18 0 t18 0 M300 452 q9 -6 18 0 t18 0" fill="none" stroke={c.riverlight} strokeWidth="4" strokeLinecap="round" />

      {/* The slope. */}
      <path d="M-10 190 L300 382 Q250 430 236 490 H-10 Z" fill={c.lawn} {...line} />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3, 4, 5].map((i) => {
          const x = i * 48 + 6 - row * 12
          const y = HILL(x) + 58 + row * 54
          return x < 250 - row * 14 && y < 500 ? <Vine key={`${row}${i}`} x={x} y={y} /> : null
        }),
      )}

      <g className="de-him" style={{ transformOrigin: '110px 236px' }}>
        <Him x={40} y={104} size={140} on={on} foot />
        <g className="de-grapes" transform="translate(110 118)">
          <path d="M-34 6 Q-40 -12 -22 -14 Q-12 -30 4 -20 Q24 -28 28 -10 Q42 -4 32 8 Q0 16 -34 6 Z" fill={c.leaf} {...line} />
          <path d="M-8 -20 Q-6 -34 6 -36" fill="none" {...line} />
          {[[-16, 2], [-4, 5], [9, 5], [21, 1], [-10, -8], [3, -7], [15, -8]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="7" fill={c.arch} {...line} strokeWidth="2.5" />
          ))}
        </g>
      </g>
      <g className="de-splash" style={{ transformOrigin: '262px 420px' }}>
        <g transform="translate(268 446) scale(1.3)">
          <Splash fill={c.riverlight} />
        </g>
      </g>
      {/* The water in front of him once he is in it, and a duck. */}
      <g className="de-front">
        <path d="M206 442 Q222 430 238 440 T270 440 T302 440 T334 440 T372 440 V490 H200 Z" fill={c.river} {...line} />
        <g className="de-duck">
          <path d="M300 432 Q296 416 312 418 Q318 406 330 410 Q340 414 336 424 L346 428 L336 432 Q336 446 318 446 Q302 446 300 432 Z" fill={c.gold} {...line} strokeWidth="3" />
          <circle cx="328" cy="419" r="2" fill={c.ink} />
        </g>
      </g>
    </>
  )
}
