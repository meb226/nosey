import { Flag, upright } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

const LEAF = 'M20 3 L23.5 10 L28 8 L27 17 L32 13 L33.5 17 L38 16 L35 22 L37 24 L28 31 L29 34 L21.5 33 V39 H18.5 V33 L11 34 L12 31 L3 24 L5 22 L2 16 L6.5 17 L8 13 L13 17 L12 8 L16.5 10 Z'

const Pine = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
    <path d="M-6 0 V-20 H6 V0 Z" fill={c.bark} />
    <path d="M-32 -14 Q-16 -30 -12 -46 Q-20 -42 -24 -44 Q-10 -62 0 -96 Q10 -62 24 -44 Q20 -42 12 -46 Q16 -30 32 -14 Q0 -4 -32 -14 Z" fill={c.green} />
    <path d="M0 -96 Q8 -72 16 -56 Q8 -62 2 -56 Q-6 -64 -15 -57 Q-6 -74 0 -96 Z" fill={c.white} />
  </g>
)

/** Icewine country. He stands out too long, freezes solid, and a moose gets its tongue stuck to him. */
export function Canada({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <circle cx="62" cy="62" r="30" fill={c.sun} />
      <Cloud x={92} y={84} fill={c.white} />
      <Cloud x={246} y={50} s={1.2} fill={c.white} />

      <g {...line}>
        <path d="M-30 250 Q50 130 90 128 Q130 132 210 250 Z" fill={c.far} />
        <path d="M130 250 Q220 104 256 104 Q296 108 390 250 Z" fill={c.far} />
        <path d="M52 158 Q76 128 90 128 Q108 130 132 158 Q118 154 110 166 Q98 154 88 168 Q74 154 52 158 Z" fill={c.white} strokeWidth="3" />
        <path d="M208 146 Q240 104 256 104 Q276 106 306 144 Q290 142 280 156 Q266 142 254 160 Q236 144 208 146 Z" fill={c.white} strokeWidth="3" />
      </g>
      <path d="M-10 240 H370 V300 H-10 Z" fill={c.river} />
      <path d="M-10 240 H370" {...line} />
      <path d="M150 256 q9 -5 18 0 t18 0 M40 262 q9 -5 18 0 t18 0" fill="none" stroke={c.riverlight} strokeWidth="4" strokeLinecap="round" />
      <path d="M-10 288 Q80 258 180 280 T370 270 V490 H-10 Z" fill={c.white} {...line} />
      <Pine x={26} y={300} s={1.05} />
      <Pine x={246} y={286} s={0.85} />
      <Flag x={76} y={292} tall={150} patches={[[0, 0.25, 0, 1, c.red], [0.25, 0.75, 0, 1, c.white], [0.75, 1, 0, 1, c.red]]}>
        <path transform="translate(16.5 7) scale(0.52)" d={LEAF} fill={c.red} />
      </Flag>

      {/* Vines with the grapes still on, frozen. */}
      <path d="M-10 322 H370" {...line} strokeWidth="2.5" />
      {[22, 88, 154, 220].map((x) => (
        <g key={x} transform={`translate(${x} 366)`}>
          <path d="M0 0 V-58" {...line} strokeWidth="8" />
          <path d="M0 0 V-57" stroke={c.bark} strokeWidth="4.5" />
          <path d="M-22 -44 Q-10 -56 0 -46 Q12 -58 24 -44" fill="none" {...line} />
          {[-13, 13].map((g) =>
            [[-5, -36], [5, -36], [0, -28]].map(([a, b]) => <circle key={`${g}${a}`} cx={g + a} cy={b} r="5.5" fill={c.roofs} {...line} strokeWidth="2" />),
          )}
          <path d="M-24 -46 Q-12 -58 0 -50 Q12 -60 26 -46 Q12 -48 0 -44 Q-12 -48 -24 -46 Z" fill={c.white} {...line} strokeWidth="2.5" />
        </g>
      ))}
      <path d="M-10 366 Q90 346 200 364 T370 356 V490 H-10 Z" fill={c.fog} {...line} />
      <path d="M20 440 q30 -8 60 0 M280 452 q26 -8 52 0" fill="none" stroke={c.far} strokeWidth="4" strokeLinecap="round" />

      <g className="cd-block">
        <ellipse cx="132" cy="446" rx="86" ry="11" fill={c.far} fillOpacity="0.6" />
        <g className="cd-him" style={{ transformOrigin: '132px 440px' }}>
          <Him x={62} y={286} size={140} on={on} foot tint={{ fill: c.river, className: 'cd-frost' }} />
        </g>
        <g className="cd-ice" style={{ transformOrigin: '132px 446px' }}>
          <path d="M64 270 Q132 262 200 270 Q208 356 202 442 Q132 450 62 442 Q56 356 64 270 Z" fill={c.riverlight} fillOpacity="0.55" {...line} />
          <path d="M78 286 V340 M78 354 V366 M184 424 V396" stroke={c.white} strokeWidth="7" strokeLinecap="round" />
          <path d="M88 444 l7 20 l7 -20 M150 445 l6 14 l6 -14 M178 444 l5 18 l6 -18" fill={c.riverlight} {...line} strokeWidth="3" />
        </g>
      </g>

      <g className="cd-moose" style={{ transform: 'translateX(-8px)' }}>
        <path className="cd-tongue" style={{ transformOrigin: '252px 352px' }} d="M254 342 Q224 338 202 344 Q194 352 203 360 Q226 364 254 360 Z" fill={c.pink} {...line} />
        <path d="M312 330 Q300 400 318 490 H420 V296 Q350 280 312 330 Z" fill={c.barkdark} {...line} />
        <path d="M320 268 Q352 262 392 292 V420 Q330 408 306 356 Z" fill={c.bark} {...line} />
        <path d="M322 262 Q314 236 322 214 Q296 214 288 190 Q300 196 306 192 Q298 174 304 158 Q312 176 322 178 Q322 160 334 148 Q336 170 346 178 Q354 162 370 160 Q360 184 356 204 Q346 226 342 264 Z" fill={c.clay} {...line} />
        <path d="M344 262 Q366 246 384 254 Q376 276 350 280 Z" fill={c.barkdark} {...line} />
        <path d="M346 258 Q318 244 300 268 Q290 296 262 304 Q234 314 238 336 Q242 356 270 354 Q312 352 338 324 Q362 292 346 258 Z" fill={c.bark} {...line} />
        <path d="M250 310 Q234 318 238 336 Q242 356 270 354 Q286 353 298 348 Q278 332 276 302 Z" fill={c.stoneshade} />
        <path d="M250 310 Q234 318 238 336 Q242 356 270 354 Q286 353 298 348" fill="none" {...line} />
        <path d="M250 322 q5 -4 8 1" fill="none" {...line} strokeWidth="5" />
        <circle cx="312" cy="282" r="8.5" fill={c.white} {...line} strokeWidth="3" />
        <circle cx="309" cy="283" r="3.8" fill={c.ink} />
        <path d="M322 352 Q312 376 322 392 Q336 382 338 360 Z" fill={c.barkdark} {...line} />
      </g>

      <g className="cd-snow" fill={c.white} stroke={c.far} strokeWidth="1.5">
        {Array.from({ length: 34 }, (_, i) => (
          <circle key={i} cx={(i * 83) % 366} cy={((i * 137) % 960) - 480} r={3 + (i % 3)} />
        ))}
      </g>
    </>
  )
}
