import { Flag, type Patch } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

const STARS_AND_STRIPES: Patch[] = [
  ...[0, 1, 2, 3, 4, 5, 6].map((i): Patch => [0, 1, i / 7, (i + 1) / 7, i % 2 ? c.white : c.red]),
  [0, 0.45, 0, 4 / 7, c.navy],
]

/** A redwood `w` wide at the foot. */
const Redwood = ({ x, y, w, h, far = false }: { x: number; y: number; w: number; h: number; far?: boolean }) => (
  <g {...line}>
    <path d={`M${x - w / 2} ${y} Q${x - w * 0.34} ${y - 40} ${x - w * 0.3} ${y - h} H${x + w * 0.3} Q${x + w * 0.34} ${y - 40} ${x + w / 2} ${y} Z`} fill={far ? c.barkdark : c.bark} />
    {[0.42, 0.62, 0.82].map((k) => (
      <path key={k} d={`M${x} ${y - h * k - w * 0.95} Q${x + w * 0.9} ${y - h * k - w * 0.4} ${x + w * 1.15} ${y - h * k} Q${x} ${y - h * k + w * 0.28} ${x - w * 1.15} ${y - h * k} Q${x - w * 0.9} ${y - h * k - w * 0.4} ${x} ${y - h * k - w * 0.95} Z`} fill={far ? c.leafdark : c.green} />
    ))}
  </g>
)

/** The Golden Gate in fog. He rolls out of it and into a redwood. */
export function UnitedStates({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <circle cx="78" cy="78" r="34" fill={c.sun} />
      <path d="M-10 286 Q60 218 130 268 T270 256 T380 268 V340 H-10 Z" fill={c.far} {...line} />

      {/* The bridge. */}
      <g fill="none">
        <path d="M-10 168 Q10 220 50 122 Q120 330 196 122 Q240 260 370 232" {...line} strokeWidth="9" />
        <path d="M-10 168 Q10 220 50 122 Q120 330 196 122 Q240 260 370 232" stroke={c.tomato} strokeWidth="4" />
        <path d="M78 190 V270 M100 216 V270 M122 226 V270 M144 216 V270 M168 188 V270 M220 180 V270 M244 210 V270" stroke={c.tomato} strokeWidth="3" />
      </g>
      <path d="M-10 268 H370 V280 H-10 Z" fill={c.tomato} {...line} strokeWidth="3" />
      {[50, 196].map((x) => (
        <g key={x} fill={c.tomato} {...line} strokeWidth="3">
          <path d={`M${x - 14} 116 h9 V330 h-9 Z M${x + 5} 116 h9 V330 h-9 Z`} />
          <path d={`M${x - 16} 110 h32 v14 h-32 Z M${x - 14} 160 h28 v9 h-28 Z M${x - 14} 210 h28 v9 h-28 Z`} />
        </g>
      ))}
      <Cloud x={-30} y={300} s={2.2} fill={c.fog} />
      <Cloud x={92} y={304} s={2} fill={c.fog} />
      <Cloud x={216} y={296} s={2.2} fill={c.fog} />
      <path d="M-10 318 H370 V400 H-10 Z" fill={c.fog} />

      <Redwood x={222} y={392} w={30} h={250} far />
      <Redwood x={340} y={396} w={36} h={280} far />
      <path d="M-10 376 Q180 352 370 376 V490 H-10 Z" fill={c.lawn} {...line} />
      <Flag x={34} y={398} tall={196} patches={STARS_AND_STRIPES}>
        <path d="M5 4 h.1 M12 3 h.1 M19 4 h.1 M8.5 10 h.1 M15.5 9 h.1 M5 16 h.1 M12 15 h.1 M19 16 h.1" stroke={c.white} strokeWidth="3" strokeLinecap="round" />
      </Flag>

      <g className="us-tree" style={{ transformOrigin: '286px 440px' }}>
        <path d="M232 446 Q250 380 248 -20 H326 Q324 380 344 446 Q290 462 232 446 Z" fill={c.bark} {...line} />
        <path d="M304 -20 Q306 380 326 450 L342 446 Q322 380 324 -20 Z" fill={c.barkdark} />
        <path d="M264 40 V130 M262 170 V290 M258 330 V420 M284 0 V90 M284 130 V230 M282 270 V400 M302 60 V200 M304 250 V360" {...line} strokeWidth="2.5" stroke={c.barkdark} />
        <path d="M200 104 Q220 62 286 58 Q350 60 384 104 Q330 122 286 112 Q240 124 200 104 Z M186 30 Q220 -20 286 -20 Q360 -20 390 30 Q330 50 286 40 Q236 50 186 30 Z" fill={c.green} {...line} />
      </g>

      <g className="us-roll">
        <g className="us-him" style={{ transformOrigin: '160px 384px' }}>
          <Him x={86} y={308} size={146} on={on} foot />
        </g>
      </g>
      <g className="film-burst us-burst" style={{ transformOrigin: '236px 372px' }}>
        <path d="M236 312 L250 348 L286 332 L270 368 L304 384 L266 394 L276 430 L244 408 L224 440 L216 402 L178 406 L204 378 L180 346 L218 352 Z" fill={c.gold} {...line} />
      </g>
      {/* What it shakes down. */}
      <g className="us-cone" style={{ transformOrigin: '160px 304px' }}>
        <path d="M160 270 Q184 280 180 302 Q176 324 160 326 Q144 324 140 302 Q136 280 160 270 Z" fill={c.crust} {...line} />
        <path d="M142 292 Q160 304 178 292 M140 306 Q160 318 180 306 M150 280 Q160 288 170 280" fill="none" {...line} strokeWidth="2.5" />
      </g>
      <g className="us-dizzy" fill={c.gold} {...line} strokeWidth="2.5">
        {[[104, 306], [216, 302], [160, 252]].map(([x, y]) => (
          <path key={x} d={`M${x} ${y - 11} l3.5 7.5 l8 .8 l-6 5.5 l1.8 8 l-7.3 -4.2 l-7.3 4.2 l1.8 -8 l-6 -5.5 l8 -.8 Z`} />
        ))}
      </g>

      {/* The fog he comes out of. */}
      <g className="us-fog">
        <Cloud x={-60} y={446} s={2.8} fill={c.fog} />
        <Cloud x={66} y={448} s={2.4} fill={c.fog} />
        <Cloud x={226} y={456} s={2.6} fill={c.fog} />
      </g>
    </>
  )
}
