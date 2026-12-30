import { Flag } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, line } from '@/components/films/parts'

const House = ({ x, y, w, fill, roof, door }: { x: number; y: number; w: number; fill: string; roof: string; door: string }) => (
  <g {...line}>
    <path d={`M${x} ${y} h${w} V376 h${-w} Z`} fill={fill} />
    {Array.from({ length: Math.floor(w / 12) }, (_, i) => (
      <path key={i} d={`M${x + 8 + i * 12} ${y + 8} V368`} strokeWidth="1.5" strokeOpacity="0.35" />
    ))}
    <path d={`M${x - 4} ${y - 8} h${w + 8} v12 h${-w - 8} Z`} fill={roof} />
    <path d={`M${x + w * 0.18} ${y + 24} h${w * 0.24} v34 h${-w * 0.24} Z M${x + w * 0.58} ${y + 24} h${w * 0.24} v34 h${-w * 0.24} Z`} fill={c.moon} strokeWidth="3" />
    <path d={`M${x + 4} ${y + 66} h${w - 8} v14 h${8 - w} Z`} fill={roof} strokeWidth="3" />
    <path d={`M${x + w * 0.32} 376 V${y + 100} h${w * 0.36} V376 Z`} fill={door} strokeWidth="3" />
  </g>
)

/** La Boca by moonlight. The bottle leads, and dips him further than he had planned. */
export function Argentina({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.evening} />
      <circle cx="292" cy="76" r="34" fill={c.moon} />
      <path d="M40 40 h.1 M96 84 h.1 M214 36 h.1 M236 118 h.1 M24 128 h.1 M130 30 h.1 M340 140 h.1" stroke={c.moon} strokeWidth="5" strokeLinecap="round" />

      {/* The Obelisk. */}
      <path d="M160 376 L166 92 L180 66 L194 92 L200 376 Z" fill={c.cream} {...line} />
      <path d="M182 70 L193 93 L198 374 H184 Z" fill={c.stoneshade} />
      <path d="M177 104 h6 v10 h-6 Z" fill={c.ink} />

      <House x={-8} y={214} w={78} fill={c.skyblue} roof={c.gold} door={c.tomato} />
      <House x={70} y={244} w={76} fill={c.gold} roof={c.tomato} door={c.green} />
      <House x={214} y={238} w={72} fill={c.pink} roof={c.teal} door={c.navy} />
      <House x={286} y={204} w={84} fill={c.teal} roof={c.pink} door={c.gold} />
      <Flag x={30} y={206} tall={88} patches={[[0, 1, 0, 1, c.white], [0, 1, 0, 0.33, c.skyblue], [0, 1, 0.67, 1, c.skyblue]]}>
        <circle cx="27" cy="18" r="4.5" fill={c.gold} stroke={c.crust} strokeWidth="1.5" />
      </Flag>

      {/* Lights across the street. */}
      <path d="M-10 176 Q180 262 370 170" fill="none" {...line} strokeWidth="2.5" />
      {[24, 72, 120, 240, 288, 336].map((x, i) => {
        const t = (x + 10) / 380
        return <circle key={x} cx={x} cy={176 * (1 - t) ** 2 + 524 * t * (1 - t) + 170 * t * t + 8} r="7" fill={[c.moon, c.gold, c.pink][i % 3]} {...line} strokeWidth="2.5" />
      })}

      <path d="M-10 372 H370 V490 H-10 Z" fill={c.arch} />
      <path d="M-10 372 H370" {...line} />
      <path d="M-10 412 H370 M-10 454 H370 M60 372 L20 490 M140 372 L124 490 M220 372 L236 490 M300 372 L340 490" stroke={c.evening} strokeWidth="4" />
      <ellipse cx="180" cy="444" rx="138" ry="26" fill={c.moon} fillOpacity="0.28" />

      <path className="ar-puddle" style={{ transformOrigin: '270px 454px' }} d="M206 454 Q214 438 250 442 Q290 432 330 446 Q352 456 320 464 Q270 474 230 466 Q206 464 206 454 Z" fill={c.wine} />
      <g className="ar-pair" style={{ transformOrigin: '180px 440px' }}>
        <g className="ar-him" style={{ transformOrigin: '222px 440px' }}>
          <Him x={148} y={290} size={148} on={on} foot>
            <g transform="translate(74 100) rotate(-12)">
              <path d="M-22 2 Q0 8 24 -2" fill="none" {...line} stroke={c.leafdark} />
              <circle cx="26" cy="-4" r="9" fill={c.red} {...line} strokeWidth="2.5" />
              <path d="M22 -5 q4 -5 8 0 q-3 5 -7 2" fill="none" {...line} strokeWidth="1.8" />
            </g>
          </Him>
        </g>
        <g className="ar-bottle" style={{ transformOrigin: '116px 446px' }}>
          <path d="M82 446 V330 Q82 306 102 294 V248 H130 V294 Q150 306 150 330 V446 Q116 454 82 446 Z" fill={c.bottle} {...line} />
          <path d="M136 312 Q143 320 143 332 V440" fill="none" stroke={c.leaf} strokeWidth="5" strokeLinecap="round" />
          <path d="M99 240 H133 V262 H99 Z" fill={c.wine} {...line} />
          <path d="M82 344 H150 V414 H82 Z" fill={c.label} {...line} />
          <path d="M100 368 h9 M124 368 h9" {...line} strokeWidth="5" />
          <path d="M104 384 Q116 380 128 384 Q116 392 104 384 Z" fill={c.ink} {...line} strokeWidth="2.5" />
          <path d="M108 398 q8 5 16 0" fill="none" {...line} strokeWidth="3" />
          <path d="M84 246 Q116 254 148 246 Q146 238 134 238 L130 218 Q116 212 102 218 L98 238 Q86 238 84 246 Z" fill={c.ink} />
          <path className="ar-arm" d="M146 358 Q178 372 190 366" fill="none" {...line} strokeWidth="8" />
        </g>
      </g>
      <g className="ar-spill" fill={c.wine} {...line} strokeWidth="2.5">
        <path d="M318 356 Q330 376 322 384 Q310 388 310 374 Z M336 376 Q346 394 338 402 Q328 404 328 392 Z M306 392 Q314 406 308 414 Q298 416 298 406 Z" />
      </g>
    </>
  )
}
