import { Flag } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

const HOUSES = [
  [-6, 236, 44, 96, c.pink], [38, 214, 40, 128, c.gold], [78, 240, 42, 110, c.white], [120, 222, 40, 130, c.teal],
] as const

const Barrel = ({ r }: { r: number }) => (
  <>
    <circle r={r} fill={c.board} {...line} />
    <circle r={r * 0.78} fill={c.bread} {...line} strokeWidth="3" />
    <path d={`M${-r * 0.3} ${-r * 0.7} V${r * 0.7} M${r * 0.3} ${-r * 0.7} V${r * 0.7} M${-r * 0.76} 0 H${r * 0.76}`} {...line} strokeWidth="2.5" />
    <circle r={r * 0.15} fill={c.wine} {...line} strokeWidth="2.5" />
  </>
)

/** Porto. He gets on a barrel at the top of the hill, and gets off inside it. */
export function Portugal({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.morning} />
      <circle cx="286" cy="84" r="36" fill={c.sun} />
      <Cloud x={196} y={62} />
      <Cloud x={24} y={96} s={0.9} />

      <path d="M-10 262 Q90 206 200 244 T370 226 V360 H-10 Z" fill={c.vines} {...line} />
      <path d="M-10 330 H370 V490 H-10 Z" fill={c.river} />
      <path d="M190 350 q9 -6 18 0 t18 0 M300 344 q9 -6 18 0 t18 0 M250 372 q9 -6 18 0 t18 0" fill="none" stroke={c.riverlight} strokeWidth="4" strokeLinecap="round" />

      {/* The iron bridge, with its two decks. */}
      <g fill="none" {...line} stroke={c.ink}>
        <path d="M140 340 Q250 100 366 340" strokeWidth="15" />
        <path d="M140 340 Q250 100 366 340" stroke={c.steel} strokeWidth="8" />
        <path d="M164 340 Q250 156 342 340" strokeWidth="11" />
        <path d="M164 340 Q250 156 342 340" stroke={c.steel} strokeWidth="5" />
        <path d="M174 288 L188 306 M190 262 L206 278 M212 238 L222 254 M240 222 L244 240 M268 224 L262 240 M296 240 L284 254 M318 266 L302 280 M334 292 L320 306 M176 214 V270 M206 214 V236 M300 214 V240 M330 214 V276" stroke={c.steel} strokeWidth="4" />
      </g>
      <path d="M120 204 H372 V216 H120 Z M150 306 H372 V315 H150 Z" fill={c.steel} {...line} strokeWidth="3" />

      {HOUSES.map(([x, y, w, h, fill], i) => (
        <g key={i} {...line}>
          <path d={`M${x} ${y} h${w} v${h + 60} h${-w} Z`} fill={fill} />
          <path d={`M${x - 3} ${y} L${x + w / 2} ${y - 20} L${x + w + 3} ${y} Z`} fill={c.tile} />
          {[0, 1].map((r) =>
            [0, 1].map((k) => <path key={`${r}${k}`} d={`M${x + 7 + k * (w / 2)} ${y + 14 + r * 32} h9 v17 h-9 Z`} fill={c.window} strokeWidth="2.5" />),
          )}
        </g>
      ))}
      <Flag x={58} y={194} tall={78} patches={[[0, 0.4, 0, 1, c.green], [0.4, 1, 0, 1, c.red]]}>
        <circle cx="21.5" cy="16" r="6.5" fill={c.gold} />
        <path d="M18.5 13 h6 v4 q-3 5 -6 0 Z" fill={c.white} stroke={c.red} strokeWidth="1.5" />
      </Flag>

      {/* The hill, cobbled. */}
      <path d="M-10 296 Q120 316 226 398 Q290 436 370 440 V490 H-10 Z" fill={c.stoneshade} {...line} />
      <path d="M14 326 q12 0 20 6 M70 344 q12 2 20 9 M40 366 q12 0 20 6 M120 372 q12 4 18 12 M90 402 q12 0 20 6 M20 408 q12 0 20 6 M160 414 q12 4 18 12 M56 446 q12 0 20 6 M130 450 q12 0 20 6 M206 440 q12 4 18 10 M270 460 q12 0 20 5" fill="none" {...line} strokeWidth="2.5" />

      {/* What he runs into. */}
      <g className="pt-stack" style={{ transformOrigin: '320px 440px' }}>
        {[[296, 418], [344, 418], [320, 378]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <Barrel r={24} />
          </g>
        ))}
      </g>

      <g className="pt-ride">
        <g className="pt-him" style={{ transformOrigin: '120px 296px' }}>
          <Him x={44} y={148} size={152} on={on} />
        </g>
        <g transform="translate(120 314)">
          <g className="pt-barrel">
            <Barrel r={33} />
          </g>
        </g>
      </g>

      <g className="film-burst pt-burst" style={{ transformOrigin: '280px 380px' }}>
        <path d="M280 300 L298 346 L344 326 L324 368 L366 388 L320 398 L332 444 L292 416 L266 456 L256 410 L206 416 L240 382 L210 342 L258 350 Z" fill={c.gold} {...line} />
      </g>
      {/* Wearing it. */}
      <g className="pt-worn" style={{ transformOrigin: '180px 462px' }}>
        <Him x={94} y={236} size={172} on={on} />
        <path d="M108 356 Q180 374 252 356 Q266 410 248 466 Q180 482 112 466 Q94 410 108 356 Z" fill={c.board} {...line} />
        <path d="M136 362 Q128 412 138 470 M164 366 Q160 416 164 474 M196 366 Q200 416 196 474 M224 362 Q232 412 222 470" fill="none" {...line} strokeWidth="2.5" />
        <path d="M103 382 Q180 402 257 382 L259 394 Q180 414 101 394 Z M102 434 Q180 454 258 434 L256 446 Q180 466 104 446 Z" fill={c.steel} {...line} strokeWidth="3" />
      </g>
    </>
  )
}
