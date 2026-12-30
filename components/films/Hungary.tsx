import { Flag, across } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

/** The baths in Budapest. It is so warm that he nods off, and goes under. */
export function Hungary({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <circle cx="44" cy="54" r="26" fill={c.sun} />
      <Cloud x={280} y={56} />

      {/* The yellow palace round the pool. */}
      <path d="M-10 164 H370 V310 H-10 Z" fill={c.cheese} {...line} />
      <path d="M112 128 H248 V310 H112 Z" fill={c.cheese} {...line} />
      <path d="M120 128 Q120 66 180 62 Q240 66 240 128 Z" fill={c.teal} {...line} />
      <path d="M150 126 Q152 82 180 62 Q208 82 210 126 M180 62 V126" fill="none" {...line} strokeWidth="2.5" />
      <path d="M-14 152 H112 V168 H-14 Z M248 152 H374 V168 H248 Z M104 122 H256 V136 H104 Z" fill={c.cream} {...line} />
      <Flag x={180} y={64} tall={36} patches={across(c.red, c.white, c.green)} />
      {[16, 54, 92, 268, 306, 344].map((x) => (
        <path key={x} d={`M${x - 13} 272 V212 Q${x} 192 ${x + 13} 212 V272 Z`} fill={c.window} {...line} strokeWidth="3" />
      ))}
      <path d="M148 290 V198 Q180 158 212 198 V290 Z" fill={c.window} {...line} />
      <path d="M180 180 V290 M148 226 H212" {...line} strokeWidth="3" />
      <path d="M126 150 V290 M234 150 V290" stroke={c.cream} strokeWidth="9" />
      <path d="M-10 288 H370 V324 H-10 Z" fill={c.cream} {...line} />
      <path d="M-10 316 H370 V490 H-10 Z" fill={c.river} {...line} />
      <path d="M24 336 q9 -5 18 0 t18 0 M286 334 q9 -5 18 0 t18 0" fill="none" stroke={c.riverlight} strokeWidth="4" strokeLinecap="round" />

      <g className="hu-him" style={{ transformOrigin: '180px 380px' }}>
        <Him x={94} y={230} size={172} on={on} />
        <g className="hu-mask">
          <path d="M112 296 H248" {...line} strokeWidth="6" />
          <path d="M126 284 Q152 276 180 284 Q208 276 234 284 Q240 312 218 320 Q194 322 180 304 Q166 322 142 320 Q120 312 126 284 Z" fill={c.pink} {...line} />
          <path d="M142 300 q9 8 18 0 M200 300 q9 8 18 0" fill="none" {...line} strokeWidth="3.5" />
        </g>
        <path d="M126 246 Q124 218 152 220 Q180 208 208 220 Q236 218 234 246 Q180 258 126 246 Z" fill={c.white} {...line} />
        <path d="M134 234 Q180 246 226 234" fill="none" stroke={c.red} strokeWidth="4" />
      </g>

      <path d="M-10 368 Q20 356 50 368 T110 368 T170 368 T230 368 T290 368 T350 368 T410 368 V490 H-10 Z" fill={c.river} {...line} />
      <path d="M130 392 q9 -5 18 0 t18 0 M216 404 q9 -5 18 0 t18 0 M60 452 q9 -5 18 0 t18 0" fill="none" stroke={c.riverlight} strokeWidth="4" strokeLinecap="round" />

      {/* Somebody left their chess game. */}
      <g className="hu-board" style={{ transformOrigin: '292px 420px' }}>
        <path d="M242 414 L262 394 H336 L348 414 L346 428 H244 Z" fill={c.board} {...line} />
        <path d="M242 414 L262 394 H336 L348 414 Z" fill={c.cream} {...line} />
        <path d="M256 400 H274 L268 408 H248 Z M292 394 H310 L311 401 H291 Z M311 401 H328 L334 408 H312 Z M274 401 H291 L290 408 H268 Z" fill={c.ink} />
        <path d="M264 406 V394 Q258 384 268 380 Q278 384 272 394 V406 Z M318 404 V386 L314 376 L320 380 L324 374 L328 380 L334 376 L330 386 V404 Z" fill={c.awning} {...line} strokeWidth="3" />
        <path d="M292 402 V390 Q286 380 296 376 Q306 380 300 390 V402 Z" fill={c.white} {...line} strokeWidth="3" />
      </g>

      <g className="hu-steam" fill="none" stroke={c.white} strokeOpacity="0.8" strokeWidth="8" strokeLinecap="round">
        <path d="M40 356 q-12 -14 0 -28 t0 -28 M92 350 q12 -14 0 -28 t0 -28 M320 352 q-12 -14 0 -28 t0 -28 M272 346 q12 -14 0 -28 t0 -28" />
      </g>
      {[[246, 232, 26], [270, 204, 34], [300, 168, 44]].map(([x, y, size], i) => (
        <text key={x} className="hu-z font-logo font-black" style={{ animationDelay: `${2100 + i * 330}ms` }} x={x} y={y} fontSize={size} fill={c.white} stroke={c.ink} strokeWidth="6" strokeLinejoin="round" paintOrder="stroke">Z</text>
      ))}
      <g className="hu-bubbles" fill={c.riverlight} {...line} strokeWidth="3">
        <circle cx="160" cy="360" r="9" />
        <circle cx="184" cy="350" r="13" />
        <circle cx="206" cy="362" r="8" />
        <circle cx="176" cy="372" r="7" />
      </g>
      <g className="hu-splash" style={{ transformOrigin: '180px 372px' }}>
        <path d="M84 376 Q82 330 104 316 Q112 340 126 348 Q124 300 144 276 Q158 310 170 336 Q180 280 200 268 Q210 306 212 344 Q232 330 242 306 Q264 330 268 376 Z" fill={c.riverlight} {...line} />
        <circle cx="92" cy="292" r="7" fill={c.riverlight} {...line} />
        <circle cx="262" cy="280" r="8" fill={c.riverlight} {...line} />
        <circle cx="172" cy="246" r="7" fill={c.riverlight} {...line} />
      </g>
    </>
  )
}
