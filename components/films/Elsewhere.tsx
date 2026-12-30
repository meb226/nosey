import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

/** Everywhere without a film of its own. A plane drops him onto the map. */
export function Elsewhere({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <Cloud x={24} y={150} />
      <Cloud x={272} y={206} />
      <Cloud x={226} y={52} />

      {/* The map, with a cross where he was meant to land. */}
      <path d="M-10 348 Q60 322 120 344 T250 340 T370 340 V490 H-10 Z" fill={c.river} {...line} />
      <g {...line}>
        <path d="M-10 372 Q30 350 70 364 Q112 362 106 390 Q120 412 90 420 Q60 446 26 432 L-10 438 Z" fill={c.hill} />
        <path d="M148 392 Q150 366 200 370 Q250 354 298 372 Q352 380 340 414 Q350 446 300 450 Q250 472 206 456 Q152 462 150 430 Q136 412 148 392 Z" fill={c.lawn} />
      </g>
      <path d="M232 396 l14 -22 l14 22 Z M254 398 l11 -16 l11 16 Z M34 392 l12 -18 l12 18 Z" fill={c.farshade} {...line} strokeWidth="3" />
      <path d="M44 412 Q90 392 130 416 T196 400" fill="none" stroke={c.white} strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" />
      <path d="M298 400 L320 422 M320 400 L298 422" {...line} strokeWidth="12" />
      <path d="M298 400 L320 422 M320 400 L298 422" stroke={c.red} strokeWidth="6" strokeLinecap="round" />

      <g className="el-plane">
        <path d="M62 62 Q56 34 68 30 Q80 32 92 54 Z" fill={c.pink} {...line} />
        <path d="M60 66 Q70 50 120 50 H176 Q204 54 206 70 Q204 86 170 88 H104 Q72 84 60 66 Z" fill={c.white} {...line} />
        <path d="M120 74 Q96 96 92 110 Q110 114 126 104 L156 78 Z" fill={c.pink} {...line} />
        <g fill={c.window} {...line} strokeWidth="2.5">
          <circle cx="112" cy="64" r="5" />
          <circle cx="132" cy="64" r="5" />
          <circle cx="152" cy="64" r="5" />
          <path d="M172 58 H188 Q198 62 200 68 H172 Z" />
        </g>
        <ellipse className="el-prop" style={{ transformOrigin: '210px 70px' }} cx="210" cy="70" rx="5" ry="27" fill={c.gold} {...line} strokeWidth="2.5" />
      </g>

      <ellipse className="el-shadow" style={{ transformOrigin: '186px 450px' }} cx="186" cy="450" rx="46" ry="8" fill={c.ink} fillOpacity="0.25" />
      <g className="el-drop" style={{ transformOrigin: '186px 200px' }}>
        <path className="el-lines" d="M96 232 L158 312 M141 236 L172 310 M231 236 L200 310 M276 232 L214 312" {...line} strokeWidth="2.5" />
        <Him x={114} y={300} size={144} on={on} foot />
        <g className="el-chute" style={{ transformOrigin: '186px 240px' }}>
          <path d="M92 236 Q96 150 186 146 Q276 150 280 236 Q256 222 233 238 Q210 222 186 238 Q163 222 139 238 Q116 222 92 236 Z" fill={c.gold} {...line} />
          <path d="M139 238 Q138 160 186 146 Q234 160 233 238 Q210 222 186 238 Q163 222 139 238 Z" fill={c.pink} {...line} />
          <path d="M186 146 V238" {...line} />
        </g>
      </g>
    </>
  )
}
