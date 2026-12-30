import { Flag } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

const Tomato = ({ x, y, r = 11 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 11})`}>
    <ellipse rx="12" ry="10.5" fill={c.tomato} {...line} strokeWidth="3" />
    <path d="M-6 -8 L0 -5 L6 -8 L3 -3 L0 -1 L-3 -3 Z" fill={c.leafdark} {...line} strokeWidth="1.5" />
  </g>
)

const Splat = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c.tomato}>
    <path d="M-4 -16 Q6 -24 10 -12 Q24 -14 20 -2 Q28 8 15 10 V24 a4 4 0 0 1 -8 0 V14 Q0 20 -5 13 V32 a4 4 0 0 1 -8 0 V10 Q-26 8 -19 -3 Q-24 -16 -11 -12 Q-10 -20 -4 -16 Z" />
    <circle cx="27" cy="-16" r="4" />
    <circle cx="-26" cy="14" r="3.5" />
  </g>
)

function Spire({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g>
      <path d={`M${x - 13} ${y} Q${x - 12} ${y - h * 0.6} ${x - 3} ${y - h} H${x + 3} Q${x + 12} ${y - h * 0.6} ${x + 13} ${y} Z`} fill={c.stoneshade} {...line} />
      <path d={`M${x - 4} ${y - 10} V${y - h * 0.72} M${x + 4} ${y - 10} V${y - h * 0.72}`} stroke={c.arch} strokeWidth="3.5" strokeDasharray="7 5" />
      <circle cx={x} cy={y - h - 4} r="6" fill={c.gold} {...line} strokeWidth="3" />
    </g>
  )
}

/** Where each tomato starts and lands, and when. The splats are timed to match in films.css. */
const THROWN = [[-150, -60, 134, 334], [190, -90, 230, 328], [-170, 20, 160, 362], [180, 10, 208, 254], [-150, -120, 158, 252], [190, -40, 204, 360]]

/** The Sagrada Família, and a tomato fight. He comes out of it redder. */
export function Spain({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <circle cx="58" cy="72" r="34" fill={c.sun} />
      <Cloud x={16} y={118} />
      <Cloud x={274} y={52} />

      <Spire x={142} y={250} h={128} />
      <Spire x={226} y={250} h={128} />
      <Spire x={170} y={250} h={178} />
      <Spire x={198} y={250} h={178} />
      <path d="M118 340 V262 L184 206 L250 262 V340 Z" fill={c.stone} {...line} />
      <path d="M150 340 V296 L184 250 L218 296 V340 Z" fill={c.arch} {...line} />
      <circle cx="184" cy="236" r="8" fill={c.skyblue} {...line} strokeWidth="3" />

      {/* Houses, with washing out. */}
      <g {...line}>
        <path d="M-10 232 H84 V400 H-10 Z" fill={c.peach} />
        <path d="M-14 232 Q36 214 92 232 V242 H-14 Z" fill={c.tile} />
        <path d="M276 214 H374 V400 H276 Z" fill={c.gold} />
        <path d="M268 214 Q320 196 374 214 V224 H268 Z" fill={c.tile} />
      </g>
      <g fill={c.window} {...line} strokeWidth="3">
        <path d="M8 292 V268 a11 11 0 0 1 22 0 V292 Z M48 292 V268 a11 11 0 0 1 22 0 V292 Z M290 276 V252 a11 11 0 0 1 22 0 V276 Z M330 276 V252 a11 11 0 0 1 22 0 V276 Z" />
      </g>
      <path d="M2 294 H76 M284 278 H358" {...line} strokeWidth="6" />
      <path d="M84 262 Q180 296 276 256" fill="none" {...line} strokeWidth="2" />
      <path d="M100 267 l20 5 l-2 24 l-20 -5 Z" fill={c.pink} {...line} strokeWidth="2.5" />
      <path d="M244 267 l18 -5 l5 20 l-18 5 Z" fill={c.white} {...line} strokeWidth="2.5" />
      <Flag x={40} y={226} tall={84} patches={[[0, 1, 0, 1, c.gold], [0, 1, 0, 0.26, c.red], [0, 1, 0.74, 1, c.red]]}>
        <path d="M13 13 h9 v7 q-4.5 6 -9 0 Z" fill={c.red} />
      </Flag>

      <path d="M-10 368 H370 V490 H-10 Z" fill={c.clay} />
      <path d="M-10 368 H370" {...line} />

      <g className="es-him" style={{ transformOrigin: '180px 430px' }}>
        <Him x={86} y={224} size={188} on={on} tint={{ fill: c.tomato, className: 'es-blush' }} />
        {THROWN.map(([, , x, y], i) => (
          <g key={i} className="es-splat" style={{ animationDelay: `${1000 + i * 620}ms`, transformOrigin: `${x}px ${y}px` }}>
            <Splat x={x} y={y} s={i % 2 ? 0.75 : 0.9} />
          </g>
        ))}
      </g>
      {THROWN.map(([dx, dy, x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="es-tomato" style={{ animationDelay: `${450 + i * 620}ms`, ['--x' as string]: `${dx * 1.5}px`, ['--y' as string]: `${dy}px` }}>
            <Tomato x={0} y={0} r={14} />
          </g>
        </g>
      ))}

      {/* The stall. */}
      <path d="M30 420 H330 L318 490 H42 Z" fill={c.board} {...line} />
      <path d="M36 442 H324 M40 466 H320" {...line} strokeWidth="3" />
      {[[56, 412], [84, 414], [112, 411], [140, 414], [168, 412], [196, 414], [224, 411], [252, 414], [280, 412], [306, 413], [70, 396], [98, 396], [266, 396], [292, 396], [84, 380], [280, 380]].map(([x, y], i) => (
        <Tomato key={i} x={x} y={y} r={14} />
      ))}
    </>
  )
}
