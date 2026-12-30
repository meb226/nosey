import { Flag } from '@/components/films/Flag'
import { Him } from '@/components/films/Him'
import { c, Cloud, line } from '@/components/films/parts'

/** The Maipo Valley, under the Andes. A llama takes its time, and then spits. */
export function Chile({ on }: { on: boolean }) {
  return (
    <>
      <rect width="360" height="480" fill={c.day} />
      <circle cx="48" cy="60" r="30" fill={c.sun} />
      <Cloud x={96} y={56} />
      <Cloud x={284} y={48} s={1.2} />
      <g {...line}>
        <path d="M-40 270 L46 112 L130 270 Z" fill={c.far} />
        <path d="M220 270 L318 96 L410 270 Z" fill={c.far} />
        <path d="M60 270 L186 74 L306 270 Z" fill={c.far} />
        <path d="M186 74 L236 156 L218 148 L204 168 L184 146 L166 166 L150 152 L134 156 Z M318 96 L356 162 L340 156 L326 172 L308 154 L294 164 L281 160 Z M46 112 L76 170 L60 162 L46 178 L32 160 L15 169 Z" fill={c.white} strokeWidth="3" />
      </g>
      <path d="M-10 268 Q90 240 190 262 T370 252 V340 H-10 Z" fill={c.lawn} {...line} />
      <path d="M-4 288 Q90 262 190 282 T364 274 M-4 310 Q90 284 190 304 T364 296" fill="none" stroke={c.leaf} strokeWidth="9" strokeDasharray="3 17" strokeLinecap="round" />
      <Flag x={40} y={282} tall={128} patches={[[0, 1, 0, 0.5, c.white], [0, 1, 0.5, 1, c.red], [0, 0.34, 0, 0.5, c.blue]]}>
        <path d="M9 3 l1.8 4 l4.2 .4 l-3.2 2.8 l1 4.2 l-3.8 -2.2 l-3.8 2.2 l1 -4.2 l-3.2 -2.8 l4.2 -.4 Z" fill={c.white} />
      </Flag>
      <path d="M-10 336 Q100 314 200 330 T370 322 V490 H-10 Z" fill={c.cheese} {...line} />
      <path d="M22 356 h28 M166 350 h24 M24 462 h40 M190 466 h30" stroke={c.cheeseshade} strokeWidth="5" strokeLinecap="round" />

      <ellipse cx="98" cy="446" rx="62" ry="9" fill={c.cheeseshade} />
      <g className="cl-him" style={{ transformOrigin: '98px 446px' }}>
        <Him x={18} y={278} size={160} on={on} foot />
        <g className="cl-splat" style={{ transformOrigin: '112px 330px' }}>
          <path d="M84 318 Q88 302 104 308 Q114 294 126 306 Q144 304 142 320 Q150 334 136 342 V364 Q130 372 125 364 V348 Q114 352 108 346 V358 Q102 366 97 357 V344 Q80 338 84 318 Z" fill={c.stink} {...line} />
          <circle cx="112" cy="320" r="5" fill={c.white} fillOpacity="0.7" />
        </g>
      </g>

      <g className="cl-llama">
        <path d="M256 392 V444 H274 V392 M280 392 V444 H298 V392 M322 392 V444 H340 V392 M344 392 V444 H362 V392" fill={c.label} {...line} />
        <path d="M356 318 Q382 310 384 334 Q380 352 358 346 Z" fill={c.wool} {...line} />
        <path d="M244 344 Q238 312 246 292 L238 214 Q262 196 284 214 L286 288 Q330 276 356 298 Q378 330 366 384 Q356 408 334 400 Q308 412 286 402 Q262 408 252 390 Q240 370 244 344 Z" fill={c.wool} {...line} />
        <path d="M294 288 Q326 278 350 294 Q358 326 354 354 Q326 366 296 356 Q288 320 294 288 Z" fill={c.tomato} {...line} />
        <path d="M292 312 Q324 302 356 316 M292 334 Q324 326 357 338" fill="none" stroke={c.cheese} strokeWidth="6" />
        <path d="M296 356 v10 M308 359 v10 M320 361 v10 M332 360 v10 M344 358 v10" {...line} strokeWidth="4" />
        <g className="cl-head" style={{ transformOrigin: '262px 220px' }}>
          <path d="M248 168 Q238 140 250 128 Q262 142 262 166 Z M270 166 Q266 138 280 128 Q290 146 284 168 Z" fill={c.wool} {...line} />
          <path d="M234 186 Q242 160 264 162 Q290 164 288 194 Q290 222 264 226 Q246 228 240 218 Z" fill={c.wool} {...line} />
          <path d="M246 168 Q250 150 262 158 Q274 148 278 164 Q288 170 276 176 Q262 170 250 176 Q240 174 246 168 Z" fill={c.label} {...line} strokeWidth="3" />
          <g className="cl-chew">
            <path d="M242 206 Q224 210 210 206 Q208 220 224 224 Q240 226 248 218 Z" fill={c.stoneshade} {...line} />
          </g>
          <path d="M244 188 Q222 184 208 192 Q200 202 212 209 Q230 214 248 208 Z" fill={c.stone} {...line} />
          <path d="M212 198 v.1" {...line} strokeWidth="6" />
          <circle cx="252" cy="188" r="7.5" fill={c.white} {...line} strokeWidth="2.5" />
          <circle cx="249" cy="189" r="3.5" fill={c.ink} />
          <path d="M243 180 L262 182" {...line} strokeWidth="4" />
        </g>
      </g>

      <g className="cl-spit">
        <path d="M196 208 Q176 200 164 214 Q158 230 174 234 Q190 232 212 216 Z" fill={c.stink} {...line} />
        <circle cx="206" cy="232" r="4.5" fill={c.stink} {...line} strokeWidth="2.5" />
      </g>
    </>
  )
}
