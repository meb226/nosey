import { Him } from '@/components/films/Him'
import palette from '@/palette.json'

const c = palette.films
const line = { stroke: c.ink, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/** One floor of the tower, `w` wide and `h` tall, standing on y. */
function Floor({ y, w, h }: { y: number; w: number; h: number }) {
  const arches = Math.floor(w / 15)
  const gap = (w - 8) / arches
  return (
    <g>
      <path d={`M${-w / 2} ${y} V${y - h} H${w / 2} V${y} Z`} fill={c.white} {...line} strokeWidth="3" />
      <path d={`M${w / 2 - 14} ${y - 1.5} V${y - h + 1.5} H${w / 2 - 1.5} V${y - 1.5} Z`} fill={c.marbleshade} />
      {Array.from({ length: arches }, (_, i) => {
        const x = -w / 2 + 4 + gap * i + gap / 2
        return <path key={i} d={`M${x - 4.5} ${y - 3} V${y - h * 0.55} a4.5 5 0 0 1 9 0 V${y - 3} Z`} fill={c.arch} />
      })}
    </g>
  )
}

/** The walkway round the top of a floor, drawn after them all so none is half covered. */
const Rail = ({ y, w }: { y: number; w: number }) => (
  <rect x={-w / 2 - 5} y={y - 3.5} width={w + 10} height="7" rx="3.5" fill={c.white} {...line} strokeWidth="2.5" />
)

const Flower = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 -8 a5 5 0 0 1 8 3 a5 5 0 0 1 -1 9 a5 5 0 0 1 -7 5 a5 5 0 0 1 -7 -5 a5 5 0 0 1 -1 -9 a5 5 0 0 1 8 -3 Z" fill={c.red} {...line} strokeWidth="2.5" />
    <circle r="2.6" fill={c.gold} />
  </g>
)

const Cypress = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <path d={`M${x} ${y - h} Q${x + h * 0.2} ${y - h * 0.35} ${x + h * 0.1} ${y} H${x - h * 0.1} Q${x - h * 0.2} ${y - h * 0.35} ${x} ${y - h} Z`} fill={c.green} {...line} />
)

/** The Leaning Tower of Pisa. A feather gets up his nose, and the sneeze leans it the other way. */
export function Italy({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.sky} />
      <circle cx="296" cy="86" r="42" fill={c.sun} />

      <path d="M208 60 a14 14 0 0 1 24 -8 a19 19 0 0 1 35 4 a12 12 0 0 1 1 22 H210 a9.5 9.5 0 0 1 -2 -18 Z M20 128 a12 12 0 0 1 20 -7 a16 16 0 0 1 30 4 a10 10 0 0 1 1 18 H22 a8 8 0 0 1 -2 -15 Z" fill={c.cloud} />

      {/* Tuscany, and its vines. */}
      <path d="M-10 316 Q60 262 140 300 T290 286 T380 300 V420 H-10 Z" fill={c.hill} {...line} />
      <path d="M-6 336 Q70 300 150 326 T230 336 M-6 356 Q80 322 160 346 T230 352 M70 306 Q120 298 160 312" fill="none" stroke={c.vines} strokeWidth="7" strokeLinecap="round" strokeDasharray="1 11" />
      <path d="M20 334 V194" {...line} strokeWidth="5" />
      <circle cx="20" cy="190" r="5" fill={c.gold} {...line} strokeWidth="2.5" />
      <g className="film-flag" style={{ transformOrigin: '20px 216px' }}>
        <path d="M22 198 H70 V232 H22 Z" fill={c.white} {...line} strokeWidth="3" />
        <path d="M23.5 199.5 H38 V230.5 H23.5 Z" fill={c.green} />
        <path d="M54 199.5 H68.5 V230.5 H54 Z" fill={c.red} />
      </g>
      <Cypress x={38} y={330} h={72} />
      <Cypress x={60} y={334} h={54} />

      {/* The cathedral next door. */}
      <g {...line}>
        <path d="M252 232 Q254 186 296 180 Q338 186 340 232 Z" fill={c.roofs} />
        <path d="M296 180 V166" />
        <path d="M246 232 H346 V270 H246 Z" fill={c.white} />
        <path d="M196 292 L230 262 H370 V292 Z" fill={c.tile} />
        <path d="M200 292 H370 V390 H200 Z" fill={c.white} />
      </g>
      <path d="M202 310 H370 M202 328 H370 M202 346 H370 M248 246 H344 M248 258 H344" stroke={c.marbleshade} strokeWidth="5" />
      <g fill={c.arch} {...line} strokeWidth="3">
        {[212, 336].map((x) => (
          <path key={x} d={`M${x} 390 V342 a10 11 0 0 1 20 0 V390 Z`} />
        ))}
      </g>

      <path d="M-10 372 Q180 356 370 372 V490 H-10 Z" fill={c.lawn} />
      <ellipse cx="112" cy="396" rx="68" ry="14" fill={c.stoneshade} {...line} />

      {/* The tower. How far it leans is in films.css. */}
      <g transform="translate(112 394)">
        <g className="it-tower">
          <Floor y={0} w={92} h={46} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Floor key={i} y={-46 - i * 33} w={84} h={33} />
          ))}
          <Floor y={-244} w={60} h={32} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <Rail key={i} y={-46 - i * 33} w={i ? 84 : 90} />
          ))}
          <Rail y={-276} w={62} />
          {/* What came out with the sneeze. */}
          <g className="it-splat" fill={c.wine}>
            <path d="M40 -98 Q24 -108 18 -94 Q2 -98 4 -84 Q-10 -78 2 -68 V-50 a4 4 0 0 0 8 0 V-60 Q16 -56 18 -60 V-40 a4.5 4.5 0 0 0 9 0 V-60 Q36 -58 40 -64 Z" />
            <circle cx="-14" cy="-104" r="6" />
            <circle cx="-22" cy="-66" r="4.5" />
            <circle cx="12" cy="-126" r="5" />
            <circle cx="-4" cy="-32" r="4" />
          </g>
          <g className="it-pigeon" style={{ transformOrigin: '6px -290px' }}>
            <g transform="translate(6 -277)" {...line} strokeWidth="3">
              <path d="M-20 -6 Q-6 -22 8 -18 Q10 -30 20 -28 Q28 -26 26 -14 Q22 2 4 1 Q-10 2 -20 -6 Z" fill={c.pigeon} />
              <path className="it-wing" style={{ transformOrigin: '6px -14px' }} d="M8 -14 Q-6 -16 -16 -4 Q0 2 8 -14 Z" fill={c.roofs} />
              <path d="M27 -20 L35 -17 L26 -14 Z" fill={c.gold} />
            </g>
            <circle cx="27" cy="-299" r="2" fill={c.ink} />
          </g>
        </g>
      </g>

      <g className="it-him" style={{ transformOrigin: '282px 420px' }}>
        <Him x={198} y={248} size={168} on={on} />
        <g transform="translate(284 334) rotate(-40)">
          <g className="it-feather">
            <path d="M-2 4 Q-26 0 -34 -18 Q-10 -22 2 0 Z" fill={c.pigeon} {...line} strokeWidth="3" />
            <path d="M4 6 L-22 -11" {...line} strokeWidth="2.5" />
          </g>
        </g>
      </g>

      <g className="it-gust" fill="none" stroke={c.white} strokeWidth="8" strokeLinecap="round">
        <path d="M250 326 H176 M244 304 Q206 300 178 284 M244 348 Q206 354 180 368" />
        <path d="M232 316 H200 M232 338 H196" stroke={c.wine} strokeWidth="5" />
      </g>

      {/* Poppies, and something for him to stand behind. */}
      <path d="M172 500 Q164 470 172 448 Q160 424 184 416 Q194 400 210 412 Q226 392 246 410 Q264 392 284 410 Q302 392 322 410 Q344 394 376 412 V490 Z" fill={c.green} {...line} />
      <g>
        {[[202, 436], [236, 452], [268, 432], [304, 450], [336, 430], [40, 446], [78, 462], [128, 448]].map(([x, y]) => (
          <Flower key={x} x={x} y={y} />
        ))}
      </g>
    </>
  )
}
