import { Flag } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

/** The mouth of a clay jar buried up to its neck. What is in it is drawn between the back and the front. */
function Jar({ x, y, r, children }: { x: number; y: number; r: number; children?: React.ReactNode }) {
  const h = r * 0.3
  return (
    <>
      <ellipse cx={x} cy={y + 5} rx={r + 13} ry={h + 11} fill={c.crust} {...line} />
      <ellipse cx={x} cy={y} rx={r + 13} ry={h + 9} fill={c.clay} {...line} />
      <ellipse cx={x} cy={y} rx={r} ry={h} fill={c.tile} {...line} />
      {children}
      <path d={`M${x - r + 2} ${y} Q${x - r * 0.5} ${y - 5} ${x} ${y} T${x + r - 2} ${y} A${r - 2} ${h - 2} 0 0 1 ${x - r + 2} ${y} Z`} fill={c.board} />
      <path d={`M${x - r} ${y} A${r} ${h} 0 0 0 ${x + r} ${y}`} fill="none" {...line} />
    </>
  )
}

/** Kakheti, where wine is made in jars in the ground. He falls in one and comes up everywhere, the color of amber wine. */
export function Georgia({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.morning} />
      <circle cx="292" cy="70" r="32" fill={c.sun} />
      <Cloud x={24} y={62} s={1.2} />
      <Cloud x={206} y={92} />

      {/* The Caucasus. */}
      <g {...line}>
        <path d="M-30 260 L44 134 L122 260 Z" fill={c.far} />
        <path d="M200 260 L294 120 L390 260 Z" fill={c.far} />
        <path d="M66 260 L168 104 L268 260 Z" fill={c.far} />
        <path d="M168 104 L204 160 L190 156 L178 172 L164 156 L148 170 L133 157 Z M294 120 L326 166 L310 162 L298 176 L284 162 L263 166 Z M44 134 L68 173 L54 168 L42 180 L22 172 Z" fill={c.white} strokeWidth="3" />
      </g>
      <path d="M-10 264 Q80 220 176 250 T370 236 V340 H-10 Z" fill={c.lawn} {...line} />
      <path d="M196 268 Q260 254 370 262 M190 284 Q270 270 370 280 M200 302 Q280 288 370 300" fill="none" stroke={c.leaf} strokeWidth="7" strokeDasharray="2 14" strokeLinecap="round" />

      {/* A church with a pointed drum. */}
      <g {...line}>
        <path d="M40 278 V222 L88 198 L136 222 V278 Z" fill={c.stone} />
        <path d="M34 224 L88 194 L142 224 L136 230 L88 206 L40 230 Z" fill={c.tile} />
        <path d="M70 202 V156 H106 V202 Q88 208 70 202 Z" fill={c.stone} />
        <path d="M64 158 L88 108 L112 158 Q88 166 64 158 Z" fill={c.tile} />
        <path d="M88 108 V88 M81 95 H95" strokeWidth="4" />
        <path d="M78 278 V256 Q88 242 98 256 V278 Z" fill={c.iron} />
        <path d="M80 172 V190 M88 172 V192 M96 172 V190 M56 240 V256 M120 240 V256" strokeWidth="5" />
      </g>
      <Flag x={284} y={256} tall={122} patches={[[0, 1, 0, 1, c.white], [0.42, 0.58, 0, 1, c.red], [0, 1, 0.39, 0.61, c.red]]}>
        <path d="M11 2 v7 M7.500 5.500 h7 M11 23 v7 M7.500 26.500 h7 M43 9 v7 M39.500 12.500 h7 M43 28 v7 M39.500 31.500 h7" stroke={c.red} strokeWidth="2.6" />
      </Flag>

      <path d="M-10 318 Q100 296 200 312 T370 304 V490 H-10 Z" fill={c.hill} {...line} />
      <path d="M20 338 h26 M230 336 h30 M20 466 h34 M312 460 h30 M150 352 h22" stroke={c.cheeseshade} strokeWidth="5" strokeLinecap="round" />

      {/* Each jar hides what is below its middle by being the bottom of its own picture. */}
      <Jar x={84} y={376} r={50}>
        <svg width="360" height="376" viewBox="0 0 360 376">
          <g className="gg-in" style={{ transformOrigin: '204px 330px' }}>
            <Him x={148} y={250} size={112} on={on} foot />
          </g>
          <g className="gg-up gg-up2">
            <Him x={35} y={292} size={98} on={on} tint={{ fill: c.clay, className: 'gg-half' }} />
          </g>
        </svg>
      </Jar>
      <Jar x={288} y={370} r={48}>
        <svg width="360" height="370" viewBox="0 0 360 370">
          <g className="gg-up gg-up1">
            <Him x={239} y={286} size={98} on={on} tint={{ fill: c.clay, className: 'gg-half' }} />
          </g>
        </svg>
      </Jar>
      <Jar x={186} y={440} r={76}>
        <svg width="360" height="440" viewBox="0 0 360 440">
          <g className="gg-out" style={{ transformOrigin: '186px 440px' }}>
            <Him x={106} y={304} size={160} on={on} tint={{ fill: c.bread, className: 'gg-amber' }} />
          </g>
        </svg>
      </Jar>
      <g className="gg-drops" transform="translate(84 366)" fill={c.bread} {...line} strokeWidth="3">
        <path d="M-40 6 Q-44 -26 -30 -36 Q-24 -12 -16 -8 Q-14 -46 0 -56 Q12 -40 14 -8 Q26 -14 32 -34 Q44 -20 40 6 Z" />
        <circle cx="-40" cy="-52" r="5" />
        <circle cx="38" cy="-54" r="5" />
      </g>
      <g className="gg-hic" fill={c.white} {...line} strokeWidth="3">
        <circle cx="262" cy="318" r="7" />
        <circle cx="280" cy="298" r="10" />
        <circle cx="272" cy="270" r="6" />
      </g>
    </>
  )
}
