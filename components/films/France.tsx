import { Nosey } from '@/components/Nosey'
import palette from '@/palette.json'

const c = palette.films
const line = { stroke: c.ink, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/** A café by the Eiffel Tower. He gets his nose too close to a very ripe cheese. */
export function France({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.dusk} />
      <circle cx="92" cy="150" r="58" fill={c.sun} />

      {/* The Eiffel Tower. */}
      <g fill="none" stroke={c.iron} strokeLinecap="round" strokeLinejoin="round">
        <path d="M250 34 V60" strokeWidth="5" />
        <path d="M244 62 Q240 190 178 322 M256 62 Q260 190 322 322" strokeWidth="13" />
        <path d="M244 110 L258 130 L240 152 L264 176 M256 110 L242 130 L260 152 L236 176" strokeWidth="4" />
        <path d="M226 196 L270 240 M274 196 L230 240 M206 256 L222 288 M196 286 L232 262 M294 256 L278 288 M304 286 L268 262" strokeWidth="5" />
        <path d="M206 322 Q250 246 294 322" strokeWidth="8" />
        <path d="M222 186 H278 M202 250 H298" strokeWidth="14" />
        <path d="M240 64 H260" strokeWidth="9" />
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
      <path d="M53 272 V400" {...line} />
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
        <svg x="60" y="226" width="196" height="196" viewBox="0 0 196 196">
          <Nosey mood={on ? 'busy' : 'idle'} level={4} />
          {/* Breath on his glasses, lined up with the lenses in Nosey.tsx. */}
          <svg viewBox="28 -140 1200 1200" className="fr-fog">
            <g fill={c.glass}>
              <rect x="412" y="372" width="176" height="160" rx="70" />
              <rect x="680" y="372" width="176" height="160" rx="70" />
            </g>
            <path d="M462 478 Q494 420 540 416 M730 478 Q762 420 808 416" stroke={c.white} strokeWidth="26" strokeLinecap="round" fill="none" />
          </svg>
        </svg>
      </g>

      {/* The table. */}
      <ellipse cx="190" cy="420" rx="196" ry="34" fill={c.white} {...line} />
      <path d="M-6 420 Q-2 454 10 490 H370 L386 420 Q380 454 190 454 Q0 454 -6 420 Z" fill={c.awning} {...line} />
      <path d="M60 446 L66 490 H100 L96 451 Z M136 454 L138 490 H172 L172 455 Z M210 455 L210 490 H244 L246 453 Z M284 449 L280 490 H314 L322 443 Z" fill={c.white} />

      {/* A baguette. */}
      <g transform="translate(66 414) rotate(-10)">
        <rect x="-60" y="-13" width="118" height="26" rx="13" fill={c.bread} {...line} />
        <path d="M-38 -8 L-26 8 M-14 -8 L-2 8 M10 -8 L22 8 M32 -8 L42 6" stroke={c.crust} strokeWidth="5" strokeLinecap="round" />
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
      <g className="fr-stink" fill="none" stroke={c.stink} strokeWidth="9" strokeLinecap="round">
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
