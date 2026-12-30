import { Nosey } from '@/components/Nosey'
import palette from '@/palette.json'

const c = palette.films
const line = { stroke: c.ink, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/** A pointed Venetian window. */
const Arch = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x} ${y} V${y - 26} Q${x} ${y - 36} ${x + 10} ${y - 46} Q${x + 20} ${y - 36} ${x + 20} ${y - 26} V${y} Z`} fill={c.water} {...line} />
)

function Barrel({ x, y, late }: { x: number; y: number; late?: boolean }) {
  return (
    <g className="film-bob" style={late ? { animationDelay: '-700ms' } : undefined}>
      <g transform={`translate(${x} ${y}) rotate(-8)`}>
        <path d="M-26 -16 Q0 -24 26 -16 Q34 0 26 16 Q0 24 -26 16 Q-34 0 -26 -16 Z" fill={c.barrel} {...line} />
        <path d="M-12 -20 Q-18 0 -12 20 M12 -20 Q18 0 12 20" stroke={c.hoop} strokeWidth="5" fill="none" />
      </g>
    </g>
  )
}

const Boater = () => (
  <g {...line}>
    <path d="M-30 -6 L-27 -30 Q0 -36 27 -30 L30 -6 Z" fill={c.straw} />
    <path d="M-31 -8 L-29 -20 Q0 -25 29 -20 L31 -8 Z" fill={c.red} />
    <ellipse cy="-4" rx="54" ry="9" fill={c.straw} />
  </g>
)

const Bloomers = () => (
  <g {...line}>
    <path d="M-34 0 H34 L46 50 Q32 60 16 52 L0 24 L-16 52 Q-32 60 -46 50 Z" fill={c.white} />
    <path d="M-34 0 H34 L36 10 H-36 Z" fill={c.pink} />
    <g fill={c.red} stroke="none">
      <circle cx="-22" cy="26" r="4.5" />
      <circle cx="22" cy="26" r="4.5" />
      <circle cx="-30" cy="43" r="4.5" />
      <circle cx="30" cy="43" r="4.5" />
    </g>
  </g>
)

/** A canal in Venice. He punts under the washing and comes out in somebody's bloomers. */
export function Italy({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.sky} />

      {/* The bell tower in St. Mark's Square. */}
      <g {...line}>
        <path d="M156 128 H198 V262 H156 Z" fill={c.brick} />
        <path d="M168 132 V250 M186 132 V250" stroke={c.tile} />
        <path d="M150 96 H204 V130 H150 Z" fill={c.bridge} />
        <path d="M160 130 V114 Q165 106 170 114 V130 M184 130 V114 Q189 106 194 114 V130" fill={c.ink} />
        <path d="M150 96 L177 34 L204 96 Z" fill={c.green} />
      </g>
      <circle cx="177" cy="30" r="5" fill={c.gold} {...line} />

      {/* The Rialto Bridge. */}
      <g {...line}>
        <path d="M70 350 V282 L177 218 L284 282 V350 H262 Q254 270 177 268 Q100 270 92 350 Z" fill={c.bridge} />
        <path d="M70 282 L177 218 L284 282 L277 290 L177 232 L77 290 Z" fill={c.bridgeshade} />
        {[96, 121, 146, 186, 211, 236].map((x) => {
          const y = 262 - (85 - Math.abs(x + 10 - 177)) * 0.42
          return <path key={x} d={`M${x} ${y} V${y - 16} Q${x + 9} ${y - 27} ${x + 18} ${y - 16} V${y} Z`} fill={c.brick} />
        })}
        <path d="M162 234 V206 L177 192 L192 206 V234 Z" fill={c.bridge} />
        <path d="M171 234 V216 Q177 208 183 216 V234 Z" fill={c.brick} />
      </g>

      {/* Palaces either side, and a cellar with its feet wet. */}
      <g {...line}>
        <path d="M-10 118 H84 V370 H-10 Z" fill={c.pink} />
        <path d="M-10 118 L-4 100 H92 L84 118 Z" fill={c.tile} />
        <path d="M278 88 H370 V370 H278 Z" fill={c.ochre} />
        <path d="M278 88 L268 70 H370 V88 Z" fill={c.tile} />
        <path d="M12 206 H72 V214 H12 Z M296 190 H356 V198 H296 Z" fill={c.bridge} />
      </g>
      <Arch x={18} y={204} />
      <Arch x={46} y={204} />
      <Arch x={302} y={188} />
      <Arch x={330} y={188} />
      <path d="M302 360 V306 Q325 276 348 306 V360 Z" fill={c.ink} />
      <rect x="282" y="244" width="62" height="24" rx="7" fill={c.cream} {...line} />
      <text x="313" y="261" textAnchor="middle" className="font-logo font-extrabold" fontSize="14" fill={c.ink}>
        Cantina
      </text>
      <path d="M28 122 L52 134" {...line} strokeWidth="5" />
      <g className="film-flag" style={{ transformOrigin: '28px 126px' }}>
        <path d="M20 124 H34 V160 H20 Z" fill={c.green} />
        <path d="M34 128 H48 V164 H34 Z" fill={c.white} />
        <path d="M48 132 H62 V168 H48 Z" fill={c.red} />
      </g>

      <path d="M-10 350 H370 V490 H-10 Z" fill={c.water} />
      <path d="M104 372 H164 M206 364 H246 M20 384 H52" stroke={c.waterlight} strokeWidth="5" strokeLinecap="round" />
      <Barrel x={318} y={368} />

      {/* The washing. */}
      <path d="M84 214 Q180 240 278 206" fill="none" {...line} strokeWidth="3" />
      <path d="M100 218 L128 224 L134 236 L126 240 L124 262 L98 258 L102 234 L94 230 Z" fill={c.blue} {...line} />
      <path d="M244 218 L260 214 L262 244 Q250 258 236 250 L246 240 Z" fill={c.red} {...line} />
      <g transform="translate(188 226)">
        <g className="it-washing">
          <Bloomers />
        </g>
        <g className="it-swapped">
          <g transform="translate(0 12) rotate(-12)">
            <Boater />
          </g>
        </g>
      </g>

      <g className="it-boat">
        <g className="film-bob">
          <path d="M96 176 L64 474" {...line} strokeWidth="11" />
          <path d="M96 176 L64 474" stroke={c.straw} strokeWidth="5" strokeLinecap="round" />
          <svg x="106" y="242" width="164" height="164" viewBox="0 0 164 164">
            <Nosey mood={on ? 'busy' : 'idle'} />
          </svg>
          <g transform="translate(188 262)">
            <g className="it-boater">
              <Boater />
            </g>
            <g className="it-swapped">
              <g transform="translate(0 -20) scale(1.16)">
                <Bloomers />
              </g>
            </g>
          </g>
          <path d="M40 366 Q56 392 96 390 H270 Q312 388 322 340 Q330 334 340 340 Q336 420 280 432 H100 Q48 428 30 372 Q34 364 40 366 Z" fill={c.gondola} />
          <path d="M100 400 H278 Q306 396 318 372" fill="none" stroke={c.gold} strokeWidth="5" strokeLinecap="round" />
          <path d="M322 342 V312 Q338 300 344 318 H334 V326 H344 M334 334 H344" fill="none" stroke={c.gold} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>

      <path d="M-10 424 Q30 414 70 424 T150 424 T230 424 T310 424 T390 424 V490 H-10 Z" fill={c.water} />
      <path d="M30 446 H86 M150 458 H220 M262 444 H316" stroke={c.waterlight} strokeWidth="6" strokeLinecap="round" />
      <Barrel x={300} y={456} late />

      {/* Mooring poles. */}
      <g {...line}>
        <path d="M10 330 H26 V490 H10 Z" fill={c.white} />
        <path d="M10 350 L26 338 V356 L10 368 Z M10 386 L26 374 V392 L10 404 Z M10 422 L26 410 V428 L10 440 Z M10 458 L26 446 V464 L10 476 Z" fill={c.blue} stroke="none" />
        <path d="M10 330 H26 V490 H10 Z" fill="none" />
        <circle cx="18" cy="324" r="9" fill={c.gold} />
      </g>
    </>
  )
}
