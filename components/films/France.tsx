import { Him } from '@/components/films/Him'
import palette from '@/palette.json'

const c = palette.films
const line = { stroke: c.ink, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/** A café by the Eiffel Tower. He gets his nose too close to a very ripe cheese. */
export function France({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.dusk} />
      <circle cx="92" cy="150" r="58" fill={c.sun} />

      <path d="M150 92 a14 14 0 0 1 24 -8 a19 19 0 0 1 35 4 a12 12 0 0 1 1 22 H152 a9.5 9.5 0 0 1 -2 -18 Z M300 150 a12 12 0 0 1 20 -7 a16 16 0 0 1 30 4 a10 10 0 0 1 1 18 H302 a8 8 0 0 1 -2 -15 Z" fill={c.cloud} />

      {/* The Eiffel Tower. */}
      <g fill="none" stroke={c.iron}>
        <path d="M250 28 V56" strokeWidth="4" strokeLinecap="round" />
        <path d="M242 100 L264 139 M258 100 L236 139 M236 141 L274 188 M264 141 L226 188 M225 194 L289 241 M275 194 L211 241" strokeWidth="3.5" />
        <path d="M204 330 Q250 236 296 330" strokeWidth="7" />
      </g>
      <g fill={c.iron}>
        <path d="M242 62 H250 Q246 194 192 340 H164 Q232 190 242 62 Z M258 62 H250 Q254 194 308 340 H336 Q268 190 258 62 Z" />
        <rect x="239" y="52" width="22" height="13" rx="3" />
        <rect x="231" y="134" width="38" height="7" rx="2" />
        <rect x="215" y="185" width="70" height="11" rx="3" />
        <rect x="195" y="238" width="110" height="13" rx="3" />
      </g>

      {/* Rooftops. */}
      <path d="M100 400 V344 Q112 322 132 334 Q146 314 166 330 Q184 316 200 332 Q222 316 238 332 Q258 318 274 334 Q290 326 300 344 V400 Z" fill={c.green} {...line} />
      <path d="M286 262 Q288 236 304 234 H370 V270 H286 Z" fill={c.roofs} {...line} />
      <path d="M288 268 H370 V400 H288 Z" fill={c.stone} {...line} />
      {[300, 332].map((x) => (
        <g key={x} {...line}>
          <path d={`M${x} 320 V292 Q${x + 10} 280 ${x + 20} 292 V320 Z`} fill={c.window} />
          <path d={`M${x - 3} 322 H${x + 23}`} />
        </g>
      ))}

      {/* The café. */}
      <path d="M-10 150 H112 V400 H-10 Z" fill={c.stone} {...line} />
      <path d="M-10 152 Q-8 108 14 104 H92 Q112 110 116 152 Z" fill={c.roofs} {...line} />
      <path d="M36 146 V126 Q48 112 60 126 V146 Z" fill={c.window} {...line} />
      <path d="M14 272 H92 V400 H14 Z" fill={c.window} {...line} />
      <path d="M53 272 V400 M14 356 H92" {...line} />
      <path d="M26 296 L38 284 M26 310 L44 292 M64 300 L78 286" stroke={c.white} strokeWidth="4" strokeLinecap="round" />
      <path d="M46 338 V348 M60 338 V348" {...line} strokeWidth="4" />
      <g {...line}>
        <path d="M-10 226 H108 L126 270 H-10 Z" fill={c.awning} />
        <path d="M22 226 H44 L52 270 H26 Z M66 226 H88 L102 270 H78 Z" fill={c.white} />
        <path d="M2 270 Q14 290 26 270 Q39 290 52 270 Q65 290 78 270 Q90 290 102 270 Q114 290 126 270 Z" fill={c.awning} />
      </g>
      <rect x="10" y="176" width="86" height="34" rx="10" fill={c.ink} />
      <text x="53" y="202" textAnchor="middle" className="font-logo font-extrabold" fontSize="27" fill={c.gold}>
        Café
      </text>
      <path d="M110 176 L152 160" {...line} strokeWidth="5" />
      <g className="film-flag" style={{ transformOrigin: '150px 160px' }} {...line} strokeWidth="3">
        <path d="M150 160 H206 V198 H150 Z" fill={c.white} />
        <path d="M150 160 H169 V198 H150 Z" fill={c.blue} stroke="none" />
        <path d="M187 160 H206 V198 H187 Z" fill={c.red} stroke="none" />
        <path d="M150 160 H206 V198 H150 Z" fill="none" />
      </g>

      <path d="M-10 380 H370 V490 H-10 Z" fill={c.street} />

      <g className="fr-him" style={{ transformOrigin: '150px 440px' }}>
        <Him x={60} y={226} size={196} level={4} on={on}>
          {/* Breath on his glasses, lined up with the lenses in Nosey.tsx. */}
          <svg viewBox="28 -140 1200 1200" className="fr-fog">
            <g fill={c.glass}>
              <rect x="412" y="372" width="176" height="160" rx="70" />
              <rect x="680" y="372" width="176" height="160" rx="70" />
            </g>
            <path d="M462 478 Q494 420 540 416 M730 478 Q762 420 808 416" stroke={c.white} strokeWidth="26" strokeLinecap="round" fill="none" />
          </svg>
        </Him>
      </g>

      {/* The table. */}
      <ellipse cx="184" cy="420" rx="216" ry="34" fill={c.white} {...line} />
      <path d="M-32 420 V490 H400 V420 Q394 454 184 454 Q-26 454 -32 420 Z" fill={c.awning} {...line} />
      <path d="M36 449.5 L30 490 H66 L70 452.5 Z M104 454.5 L101 490 H137 L139 455.8 Z M173 456 L173 490 H209 L208 456 Z M242 455 L245 490 H281 L276 453 Z M308 450.5 L314 490 H350 L341 445.5 Z" fill={c.white} />

      <ellipse cx="84" cy="425" rx="62" ry="8" fill={c.stoneshade} />
      <ellipse cx="284" cy="428" rx="66" ry="11" fill={c.stoneshade} />
      {/* A baguette. */}
      <g transform="translate(82 412) rotate(-8)">
        <rect x="-60" y="-13" width="118" height="26" rx="13" fill={c.bread} {...line} />
        <path d="M-44 -6 H40" stroke={c.cheese} strokeWidth="5" strokeLinecap="round" />
        <path d="M-40 -6 Q-32 -2 -30 7 M-18 -6 Q-10 -2 -8 7 M4 -6 Q12 -2 14 7 M26 -6 Q34 -2 36 7" stroke={c.crust} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      </g>

      {/* The cheese, and the glass keeping it in. */}
      <ellipse cx="282" cy="420" rx="62" ry="13" fill={c.board} {...line} />
      <g {...line}>
        <path d="M242 414 L318 386 Q330 400 324 416 Q284 426 242 414 Z" fill={c.cheeseshade} />
        <path d="M242 402 L306 374 Q328 380 326 392 L242 402 Z" fill={c.rind} />
        <path d="M242 402 L326 392 Q328 408 324 416 Q284 426 242 414 Z" fill={c.cheese} />
        <circle cx="272" cy="410" r="5" fill={c.cheeseshade} strokeWidth="2.5" />
        <circle cx="300" cy="405" r="7" fill={c.cheeseshade} strokeWidth="2.5" />
      </g>
      <g className="fr-stink" fill="none" stroke={c.stink} strokeWidth="7" strokeLinecap="round">
        <path className="fr-waft" d="M262 372 q-14 -16 0 -32 t0 -32" />
        <path className="fr-waft" style={{ animationDelay: '1.9s' }} d="M288 364 q-14 -18 0 -36 t0 -36" />
        <path className="fr-waft" style={{ animationDelay: '2.2s' }} d="M314 368 q-14 -16 0 -32 t0 -32" />
      </g>
      <g className="fr-dome">
        <path d="M228 418 V384 Q230 336 282 334 Q334 336 336 384 V418 Q282 430 228 418 Z" fill={c.glass} fillOpacity="0.55" {...line} />
        <path d="M246 384 Q248 358 268 352" stroke={c.white} strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="282" cy="326" r="9" fill={c.gold} {...line} />
      </g>
    </>
  )
}
