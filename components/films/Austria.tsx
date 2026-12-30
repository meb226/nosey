import { Flag, across } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, line } from '@/components/films/parts'

/** Vienna. He waltzes with a violin, faster and faster, and the room keeps going when he stops. */
export function Austria({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.evening} />
      <circle cx="306" cy="58" r="26" fill={c.moon} />
      <path d="M150 40 h.1 M196 88 h.1 M248 34 h.1 M22 36 h.1 M334 124 h.1 M232 118 h.1" stroke={c.moon} strokeWidth="5" strokeLinecap="round" />

      {/* The big wheel in the Prater. */}
      <path d="M84 156 L48 290 M84 156 L120 290" {...line} strokeWidth="6" />
      <g className="at-wheel" style={{ transformOrigin: '84px 156px' }}>
        <circle cx="84" cy="156" r="82" fill="none" {...line} strokeWidth="5" />
        <circle cx="84" cy="156" r="70" fill="none" {...line} strokeWidth="2.5" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 45} 84 156)`}>
            <path d="M84 156 V74" {...line} strokeWidth="2.5" />
            <path d="M74 64 H94 V84 H74 Z" fill={c.awning} {...line} strokeWidth="3" />
            <path d="M78 69 H90 V76 H78 Z" fill={c.sun} />
          </g>
        ))}
        <circle cx="84" cy="156" r="8" fill={c.gold} {...line} />
      </g>

      {/* A palace with the lights on. */}
      <path d="M-10 268 H370 V360 H-10 Z" fill={c.cheese} {...line} />
      <path d="M124 214 H316 V360 H124 Z" fill={c.cheese} {...line} />
      <path d="M116 216 L134 188 H306 L324 216 Z M-10 270 L-2 252 H124 V270 Z M316 270 V252 H370 V270 Z" fill={c.green} {...line} />
      <path d="M184 190 Q220 152 256 190 Z" fill={c.teal} {...line} />
      <Flag x={220} y={172} tall={62} patches={across(c.red, c.white, c.red)} />
      {[146, 184, 222, 260, 294].map((x) => (
        <path key={x} d={`M${x - 9} 254 V236 Q${x} 224 ${x + 9} 236 V254 Z`} fill={c.sun} {...line} strokeWidth="3" />
      ))}
      {[10, 48, 86, 146, 184, 222, 260, 294, 336].map((x) => (
        <path key={x} d={`M${x - 11} 326 V292 Q${x} 278 ${x + 11} 292 V326 Z`} fill={c.sun} {...line} strokeWidth="3" />
      ))}
      <path d="M-10 344 H370 V490 H-10 Z" fill={c.street} {...line} />
      <path d="M-10 384 H370 M-10 432 H370 M60 344 L10 490 M130 344 L108 490 M200 344 L206 490 M270 344 L304 490 M330 344 L384 460" stroke={c.roofs} strokeOpacity="0.45" strokeWidth="3" />
      <ellipse cx="180" cy="446" rx="138" ry="24" fill={c.sun} fillOpacity="0.45" />

      <g className="at-pair" style={{ transformOrigin: '180px 440px' }}>
        <g className="at-violin" style={{ transformOrigin: '250px 440px' }}>
          <path d="M236 432 V446 M262 432 V446" {...line} strokeWidth="6" />
          <path d="M243 288 V212 H255 V288 Z" fill={c.ink} {...line} />
          <path d="M240 214 Q236 196 249 194 Q262 196 258 214 Z" fill={c.bark} {...line} />
          <path d="M234 202 h-8 M264 202 h8 M235 210 h-8 M263 210 h8" {...line} strokeWidth="5" />
          <path d="M249 282 Q286 280 284 312 Q282 330 270 338 Q274 350 290 366 Q304 430 249 436 Q194 430 208 366 Q224 350 228 338 Q216 330 214 312 Q212 280 249 282 Z" fill={c.bread} {...line} />
          <path d="M230 366 Q222 380 230 394 M268 366 Q276 380 268 394" fill="none" {...line} strokeWidth="3" />
          <path d="M245 288 V410 M253 288 V410" stroke={c.cream} strokeWidth="2" />
          <path d="M236 410 H262 L258 422 H240 Z" fill={c.ink} />
          <path d="M232 318 q5 5 10 0 M256 318 q5 5 10 0" fill="none" {...line} strokeWidth="3.5" />
          <path d="M240 336 Q249 346 258 336 Z" fill={c.awning} {...line} strokeWidth="3" />
        </g>
        <path d="M176 360 Q200 346 220 354" fill="none" {...line} strokeWidth="6" />
        <g className="at-him" style={{ transformOrigin: '124px 440px' }}>
          <Him x={46} y={278} size={156} on={on} foot />
        </g>
      </g>

      <g className="at-note at-note1" {...line} strokeWidth="4" fill={c.ink}>
        <path d="M34 250 V222 L54 216 V244" fill="none" />
        <ellipse cx="28" cy="251" rx="7" ry="5" />
        <ellipse cx="48" cy="245" rx="7" ry="5" />
      </g>
      <g className="at-note at-note2" {...line} strokeWidth="4" fill={c.ink}>
        <path d="M324 262 V232 Q336 236 336 248" fill="none" />
        <ellipse cx="318" cy="263" rx="7" ry="5" />
      </g>
      <g className="at-dizzy" fill={c.gold} {...line} strokeWidth="3">
        {[[74, 262], [124, 246], [174, 262]].map(([x, y]) => (
          <path key={x} d={`M${x} ${y - 11} l3.5 7.5 l8 1 l-6 5.5 l1.5 8 l-7 -4 l-7 4 l1.5 -8 l-6 -5.5 l8 -1 Z`} />
        ))}
      </g>
    </>
  )
}
