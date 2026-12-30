import { Flag, JACK } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

const Sail = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g {...line} strokeWidth="3">
    <path d={`M${x} ${y} Q${x + w * 0.05} ${y - h * 0.8} ${x + w} ${y - h} Q${x + w * 0.72} ${y - h * 0.4} ${x + w * 0.8} ${y} Z`} fill={c.white} />
    <path d={`M${x + w * 0.4} ${y} Q${x + w * 0.45} ${y - h * 0.6} ${x + w} ${y - h}`} fill="none" stroke={c.stoneshade} strokeWidth="2.5" />
  </g>
)

/** Sydney Harbour. A kangaroo finds just what her pouch was missing. */
export function Australia({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.skyblue} />
      <circle cx="304" cy="70" r="34" fill={c.sun} />
      <Cloud x={180} y={62} />
      <Cloud x={92} y={104} s={0.8} />

      {/* The Harbour Bridge. */}
      <g fill="none">
        <path d="M-20 262 Q70 98 176 262" {...line} strokeWidth="14" />
        <path d="M-20 262 Q70 98 176 262" stroke={c.steel} strokeWidth="7" />
        <path d="M-10 262 Q70 132 166 262" {...line} strokeWidth="8" />
        <path d="M-10 262 Q70 132 166 262" stroke={c.steel} strokeWidth="3" />
        <path d="M18 214 V252 M44 196 V252 M70 190 V252 M96 192 V252 M122 206 V252 M146 230 V252" stroke={c.steel} strokeWidth="4" />
      </g>
      <path d="M-10 250 H200 V262 H-10 Z" fill={c.steel} {...line} strokeWidth="3" />
      <path d="M160 214 H186 V300 H160 Z" fill={c.clay} {...line} />
      <Flag x={34} y={176} tall={78} patches={[[0, 1, 0, 1, c.navy], ...JACK]}>
        <path d="M13 27 h.1 M34 20 h.1 M41 9 h.1 M48 17 h.1 M41 29 h.1" stroke={c.white} strokeWidth="5" strokeLinecap="round" />
      </Flag>

      <path d="M-10 288 H370 V400 H-10 Z" fill={c.river} />
      <path d="M-10 288 H370" {...line} />
      <path d="M30 316 q9 -6 18 0 t18 0 M110 344 q9 -6 18 0 t18 0 M300 344 q9 -6 18 0 t18 0" fill="none" stroke={c.riverlight} strokeWidth="4" strokeLinecap="round" />

      {/* The Opera House. */}
      <Sail x={310} y={282} w={44} h={54} />
      <Sail x={276} y={282} w={56} h={84} />
      <Sail x={236} y={282} w={62} h={110} />
      <Sail x={206} y={282} w={46} h={62} />
      <path d="M196 280 H366 V304 H190 Z" fill={c.clay} {...line} />

      <path d="M-10 372 Q180 354 370 372 V490 H-10 Z" fill={c.hill} {...line} />
      <path d="M20 400 q6 -12 10 0 q4 -10 8 0 M320 412 q6 -12 10 0 q4 -10 8 0 M60 456 q6 -12 10 0 q4 -10 8 0" fill="none" {...line} strokeWidth="3" stroke={c.leafdark} />

      <g className="au-stand">
        <Him x={196} y={302} size={140} on={on} foot />
      </g>

      <g className="au-roo">
        <ellipse className="au-shadow" cx="164" cy="456" rx="88" ry="9" fill={c.ink} fillOpacity="0.2" />
        <g className="au-hop" style={{ transformOrigin: '160px 456px' }}>
          <path d="M112 392 Q60 400 34 446 Q22 462 44 458 Q84 440 128 440 Z" fill={c.fur} {...line} />
          <path d="M186 206 Q172 168 184 148 Q200 158 200 198 Z M208 200 Q208 160 224 146 Q236 164 222 204 Z" fill={c.fur} {...line} />
          <path d="M188 194 Q182 176 188 162 M214 192 Q214 172 222 162" fill="none" stroke={c.pink} strokeWidth="5" strokeLinecap="round" />
          <path d="M176 250 Q166 210 198 196 Q226 190 238 212 Q264 216 266 232 Q264 246 240 246 Q226 254 214 254 Q212 292 226 330 Q236 400 200 430 Q150 446 118 420 Q92 380 124 334 Q160 300 176 250 Z" fill={c.fur} {...line} />
          <path d="M204 262 Q200 300 220 336 Q230 396 200 424 Q172 420 166 380 Q166 320 204 262 Z" fill={c.furlight} />
          <circle cx="218" cy="216" r="4.5" fill={c.ink} />
          <path d="M258 220 Q270 222 266 232 Q260 234 256 228 Z" fill={c.ink} />
          <path d="M240 240 Q248 238 252 234" fill="none" {...line} strokeWidth="3" />

          <g className="au-him" style={{ transformOrigin: '196px 370px' }}>
            <Him x={152} y={294} size={92} on={on} />
          </g>
          <path d="M154 348 Q198 368 240 346 Q250 402 206 422 Q160 412 154 348 Z" fill={c.furlight} {...line} />
          <path d="M178 278 Q214 292 236 286 Q246 288 240 296 Q210 306 176 296 Z" fill={c.fur} {...line} />
          <path d="M112 372 Q150 344 176 382 Q184 414 166 432 L212 440 Q232 444 230 456 H138 Q104 446 104 410 Q104 386 112 372 Z" fill={c.fur} {...line} />
        </g>
      </g>
    </>
  )
}
