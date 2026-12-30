import { Flag } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

const Penguin = ({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="za-step" style={{ animationDelay: `${delay}ms`, transformOrigin: '0px 0px' }}>
      <path d="M-20 0 Q-22 -9 -10 -8 Q0 -8 -2 0 Z M20 0 Q22 -9 10 -8 Q0 -8 2 0 Z" fill={c.face} {...line} strokeWidth="3" />
      <path d="M-24 -62 Q-42 -46 -36 -24 Q-28 -30 -22 -38 Z M24 -62 Q42 -46 36 -24 Q28 -30 22 -38 Z" fill={c.ink} {...line} />
      <path d="M0 -118 Q26 -118 26 -90 Q34 -60 28 -30 Q22 -6 0 -6 Q-22 -6 -28 -30 Q-34 -60 -26 -90 Q-26 -118 0 -118 Z" fill={c.ink} {...line} />
      <path d="M0 -72 Q20 -74 20 -44 Q18 -10 0 -10 Q-18 -10 -20 -44 Q-20 -74 0 -72 Z" fill={c.white} />
      <path d="M-18 -92 Q-14 -106 -2 -98 Q-6 -78 0 -76 Q6 -78 2 -98 Q14 -106 18 -92 Q18 -74 0 -72 Q-18 -74 -18 -92 Z" fill={c.white} />
      <path d="M-17 -60 Q0 -70 17 -60" fill="none" stroke={c.ink} strokeWidth="5" />
      <circle cx="-11" cy="-93" r="3.2" fill={c.ink} />
      <circle cx="11" cy="-93" r="3.2" fill={c.ink} />
      <path d="M-17 -101 q5 -5 10 -1 M17 -101 q-5 -5 -10 -1" fill="none" stroke={c.pink} strokeWidth="4" strokeLinecap="round" />
      <path d="M-6 -90 H6 L0 -77 Z" fill={c.face} {...line} strokeWidth="2.5" />
      <path d="M-8 -40 h.1 M6 -34 h.1 M-2 -24 h.1" stroke={c.ink} strokeWidth="4" strokeLinecap="round" />
    </g>
  </g>
)

/** A beach near Cape Town. The penguins look him over and decide he is one of them. */
export function SouthAfrica({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <circle cx="312" cy="62" r="30" fill={c.sun} />
      {/* Table Mountain with its cloth on. */}
      <path d="M-10 268 L36 226 L70 156 L88 134 H262 L282 162 L312 220 L370 262 V280 H-10 Z" fill={c.far} {...line} />
      <path d="M120 138 L128 196 L112 262 H60 L86 200 L92 140 Z M206 138 L216 190 L206 262 H262 L246 196 L236 138 Z" fill={c.farshade} />
      <path d="M66 146 Q58 124 80 122 Q88 104 110 112 Q128 96 150 110 Q172 94 194 110 Q216 98 234 112 Q258 104 266 122 Q288 126 280 146 Q268 156 256 146 Q244 162 228 148 Q212 164 194 148 Q178 162 160 148 Q144 164 126 148 Q110 162 96 148 Q80 160 66 146 Z" fill={c.white} {...line} />
      <Cloud x={14} y={74} />
      <path d="M-10 264 H370 V350 H-10 Z" fill={c.river} />
      <path d="M-10 264 H370" {...line} />
      <path d="M30 284 q9 -5 18 0 t18 0 M206 280 q9 -5 18 0 t18 0 M110 298 q9 -5 18 0 t18 0" fill="none" stroke={c.riverlight} strokeWidth="4" strokeLinecap="round" />
      <path d="M296 318 Q292 278 326 272 Q356 270 376 290 V330 H296 Z M-12 320 V286 Q18 272 38 294 Q48 306 42 322 Z" fill={c.stoneshade} {...line} />
      <path d="M-10 322 Q60 306 130 320 T260 318 T370 314 V490 H-10 Z" fill={c.moon} {...line} />
      <path d="M-10 326 Q60 312 130 326 T260 324 T370 320" fill="none" stroke={c.white} strokeWidth="6" />
      <Flag x={296} y={330} tall={176} patches={[[0, 1, 0, 0.34, c.red], [0, 1, 0.66, 1, c.blue], [0, 1, 0.34, 0.4, c.white], [0, 1, 0.6, 0.66, c.white], [0, 1, 0.4, 0.6, c.green]]}>
        <path d="M0 -2 L22 18 L0 38 Z" fill={c.green} />
        <path d="M0 4 L15 18 L0 32 Z" fill={c.gold} />
        <path d="M0 8 L11 18 L0 28 Z" fill={c.ink} />
      </Flag>

      <g className="za-left"><Penguin x={48} y={420} delay={-120} /></g>
      <g className="za-right"><Penguin x={312} y={424} delay={-300} /></g>
      <ellipse cx="180" cy="448" rx="64" ry="9" fill={c.cheeseshade} fillOpacity="0.6" />
      <g className="za-him" style={{ transformOrigin: '180px 446px' }}>
        <g className="za-fish" style={{ transformOrigin: '186px 300px' }}>
          <path d="M168 312 Q160 276 184 246 Q176 236 180 222 Q190 232 196 232 Q204 226 214 232 Q210 246 200 250 Q212 284 196 316 Z" fill={c.skyblue} {...line} />
          <path d="M178 284 q8 5 15 0 M180 270 q7 5 13 0" fill="none" {...line} strokeWidth="2.5" />
        </g>
        <Him x={100} y={280} size={160} on={on} foot />
      </g>
      <g className="za-far"><Penguin x={106} y={462} s={0.72} delay={-200} /></g>
      <g className="za-near"><Penguin x={258} y={464} s={0.8} /></g>
      <g className="za-heart">
        <path d="M250 262 Q236 246 246 236 Q256 230 262 242 Q270 230 280 238 Q288 250 272 262 L262 272 Z" fill={c.awning} {...line} />
      </g>
    </>
  )
}
