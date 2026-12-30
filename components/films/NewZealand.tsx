import { Flag, JACK } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

/** Vines along the wire, in the order they get eaten. */
const VINES = [34, 82, 130, 178, 226, 274, 322]

/** Marlborough. He is admiring the view, and a sheep is seeing to what is behind him. */
export function NewZealand({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <circle cx="54" cy="66" r="32" fill={c.sun} />
      <Cloud x={196} y={58} s={1.6} />
      <Cloud x={70} y={84} />

      {/* The Southern Alps over a lake. */}
      <g {...line}>
        <path d="M-20 270 L66 140 L142 270 Z" fill={c.far} />
        <path d="M210 270 L300 128 L390 270 Z" fill={c.far} />
        <path d="M90 270 L196 96 L292 270 Z" fill={c.far} />
      </g>
      <path d="M196 98 L290 268 H214 L188 190 Z M300 130 L388 268 H318 L292 206 Z M66 142 L140 268 H86 L62 204 Z" fill={c.farshade} />
      <g fill={c.white} {...line} strokeWidth="3">
        <path d="M196 96 L228 154 L214 148 L202 166 L188 148 L172 160 L160 155 Z" />
        <path d="M300 128 L328 173 L314 168 L302 182 L290 168 L272 172 Z" />
        <path d="M66 140 L90 181 L76 176 L64 190 L54 174 L39 181 Z" />
      </g>
      <path d="M-10 262 H370 V310 H-10 Z" fill={c.river} />
      <path d="M-10 262 H370" {...line} />
      <path d="M150 278 q9 -5 18 0 t18 0 M260 286 q9 -5 18 0 t18 0" fill="none" stroke={c.riverlight} strokeWidth="4" strokeLinecap="round" />
      <path d="M-10 300 Q90 272 190 296 T370 288 V490 H-10 Z" fill={c.lawn} {...line} />
      <Flag x={270} y={292} tall={140} patches={[[0, 1, 0, 1, c.navy], ...JACK]}>
        <path d="M41 8 h.1 M35 18 h.1 M47 16 h.1 M41 28 h.1" stroke={c.white} strokeWidth="7.5" strokeLinecap="round" />
        <path d="M41 8 h.1 M35 18 h.1 M47 16 h.1 M41 28 h.1" stroke={c.red} strokeWidth="4.5" strokeLinecap="round" />
      </Flag>

      {/* The vineyard. */}
      <path d="M-10 318 H370" {...line} strokeWidth="2.5" />
      {VINES.map((x, i) => (
        <g key={x} transform={`translate(${x} 356)`}>
          <path d="M0 0 V-50" {...line} strokeWidth="6" />
          <path d="M0 0 V-49" stroke={c.crust} strokeWidth="3" />
          <g className="nz-vine" style={{ animationDelay: `${900 + i * 480}ms` }}>
            <path d="M-24 -30 Q-32 -46 -16 -52 Q-8 -66 6 -58 Q22 -62 24 -46 Q34 -34 20 -26 Q6 -16 -8 -22 Q-20 -18 -24 -30 Z" fill={c.leaf} {...line} strokeWidth="3" />
            {[[-10, -34], [-3, -34], [-6.5, -28], [9, -40], [16, -40], [12.5, -34]].map(([a, b]) => (
              <circle key={a} cx={a} cy={b} r="4" fill={c.moon} {...line} strokeWidth="1.5" />
            ))}
          </g>
        </g>
      ))}

      <g className="nz-sheep">
        <g className="nz-full" style={{ transformOrigin: '60px 372px' }}>
          <path d="M42 346 V372 M54 350 V372 M72 350 V372 M84 346 V372" {...line} strokeWidth="8" />
          <path d="M26 334 Q18 316 34 312 Q38 296 54 302 Q66 292 76 302 Q94 298 96 314 Q110 322 100 336 Q102 352 84 352 Q74 362 62 354 Q48 362 42 352 Q24 352 26 334 Z" fill={c.wool} {...line} />
        </g>
        <g className="nz-head" style={{ transformOrigin: '96px 316px' }}>
          <path d="M92 304 Q108 296 120 308 Q132 324 122 336 Q108 340 98 326 Q90 316 92 304 Z" fill={c.face} {...line} />
          <path d="M94 306 Q80 304 78 314 Q88 320 96 314 Z" fill={c.face} {...line} strokeWidth="3" />
          <path d="M90 300 Q98 288 110 296 Q112 306 100 308 Z" fill={c.wool} {...line} strokeWidth="3" />
          <circle cx="110" cy="314" r="4.5" fill={c.white} />
          <circle cx="111.5" cy="314" r="2.2" fill={c.ink} />
          <path className="nz-leaf" d="M120 328 Q136 322 140 334 Q130 342 120 334 Z" fill={c.leaf} {...line} strokeWidth="2.5" />
        </g>
      </g>

      <g className="nz-him" style={{ transformOrigin: '180px 460px' }}>
        <Him x={102} y={302} size={156} on={on} />
      </g>
      <g className="nz-huh" transform="translate(236 246)">
        <path d="M-20 -26 H26 Q38 -26 38 -14 V14 Q38 26 26 26 H-6 L-24 38 L-20 22 Q-32 22 -32 10 V-14 Q-32 -26 -20 -26 Z" fill={c.white} {...line} />
        <path d="M-6 -8 Q-4 -18 5 -17 Q15 -15 12 -5 Q8 1 4 4 V7 M4 15 V15.5" fill="none" {...line} strokeWidth="5" />
      </g>
      <path d="M-10 452 Q20 430 46 446 Q72 428 100 444 Q130 428 158 444 Q188 430 214 446 Q242 428 270 444 Q300 428 326 446 Q350 434 374 448 V490 H-10 Z" fill={c.green} {...line} />
    </>
  )
}
