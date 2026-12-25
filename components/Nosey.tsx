import palette from '@/palette.json'

const c = palette.nosey

/**
 * The glass from the logo, drawn so its parts can move. The motion is in
 * globals.css. He dresses for his level (see LEVELS in lib/game.ts): things
 * worn on the head replace each other, everything else is added.
 */
export function Nosey({
  mood = 'idle',
  level = 1,
}: {
  mood?: 'idle' | 'sniff' | 'busy'
  level?: number
}) {
  const hat = level >= 7 ? 'crown' : level >= 6 ? 'top hat' : level >= 3 ? 'beret' : null
  return (
    // Stepping back a little when there is a hat to fit in.
    <svg viewBox={hat ? '28 -140 1200 1200' : '150 100 956 956'} className={`nosey nosey-${mood} h-full w-full`} aria-hidden>
      <path
        fill={c.rim}
        d="M355 212C355 146 902 146 902 212C935 330 1003 500 1003 640C1003 830 900 940 755 985C690 1010 664 1060 664 1115V1254H589V1115C589 1060 560 1010 500 985C355 940 253 830 253 640C253 500 322 330 355 212Z"
      />
      <path
        fill={c.skin}
        d="M370 250C450 303 805 303 887 250C915 350 976 500 976 640C976 850 830 965 720 988C680 1005 664 1060 664 1115V1254H607V1115C607 1050 580 1005 535 988C425 965 280 850 280 640C280 500 343 350 370 250Z"
      />
      <ellipse cx="628" cy="226" rx="239" ry="37" fill={c.inside} />
      <path
        d="M410 315C385 390 362 470 356 555"
        stroke={c.nose}
        strokeWidth="32"
        strokeLinecap="round"
        fill="none"
      />
      <g className="nosey-wine">
        <path
          fill={c.wine}
          d="M293 685C300 650 350 665 400 690C480 735 550 780 640 780C740 780 800 730 860 695C910 665 955 655 962 680C955 860 830 972 628 972C425 972 300 860 293 685Z"
        />
        <path
          fill={c.deep}
          d="M293 680C380 780 500 832 628 832C760 832 880 780 962 680C955 860 830 972 628 972C425 972 300 860 293 680Z"
        />
      </g>
      {/* The lens, behind the eye so it does not fade it. */}
      {level >= 4 && <circle cx="500" cy="448" r="90" fill={c.rim} />}
      <ellipse className="nosey-eye" cx="500" cy="448" rx="31" ry="52" fill={c.face} />
      <g fill="none" stroke={c.face} strokeLinecap="round">
        <path d="M716 463C745 432 795 430 823 457" strokeWidth="23" />
        {level < 5 && <path d="M636 742C670 748 700 730 715 709" strokeWidth="19" />}
      </g>
      <g className="nosey-nose">
        <path
          fill={c.shade}
          d="M620 478C585 478 572 500 560 530C540 575 519 610 519 645C519 695 570 712 620 712C670 712 721 695 721 645C721 610 700 575 686 530C675 500 655 478 620 478Z"
        />
        <path
          fill={c.nose}
          d="M620 478C585 478 575 500 566 530C555 565 544 580 544 610C544 640 580 649 620 649C660 649 694 640 694 610C694 580 683 565 674 530C665 500 655 478 620 478Z"
        />
        <path
          d="M521 642C565 692 675 692 719 642"
          stroke={c.crease}
          strokeWidth="9"
          fill="none"
        />
      </g>

      {level >= 2 && (
        <g fill={c.tie} stroke={c.face} strokeWidth="12" strokeLinejoin="round">
          <path d="M628 992L500 930V1054Z" />
          <path d="M628 992L756 930V1054Z" />
          <rect x="598" y="960" width="60" height="64" rx="16" />
        </g>
      )}
      {level >= 4 && (
        // Gold alone vanishes against the skin, so each line sits on a dark one.
        <g fill="none" strokeLinecap="round">
          <path d="M412 476C356 526 336 606 348 700" stroke={c.face} strokeWidth="26" />
          <path d="M412 476C356 526 336 606 348 700" stroke={c.gold} strokeWidth="11" />
          <circle cx="500" cy="448" r="90" stroke={c.face} strokeWidth="44" />
          <circle cx="500" cy="448" r="90" stroke={c.gold} strokeWidth="23" />
        </g>
      )}
      {level >= 5 && (
        <path
          fill={c.mustache}
          d="M620 716C575 684 500 690 440 752C425 768 405 764 398 748C400 800 470 822 540 800C580 788 606 768 620 748C634 768 660 788 700 800C770 822 840 800 842 748C835 764 815 768 800 752C740 690 665 684 620 716Z"
        />
      )}
      {hat === 'beret' && (
        <g fill={c.beret} stroke={c.face} strokeWidth="12" strokeLinejoin="round">
          <path d="M600 -16C598 -44 606 -62 622 -78" fill="none" strokeWidth="22" strokeLinecap="round" />
          <path d="M340 214C230 170 270 30 480 -6C700 -44 960 40 962 130C964 196 900 214 900 214C760 160 480 160 340 214Z" />
        </g>
      )}
      {hat === 'top hat' && (
        <g fill={c.hat} stroke={c.rim} strokeWidth="8" strokeLinejoin="round">
          <path d="M410 180L384 -100C470 -128 786 -128 872 -100L846 180Z" />
          <path fill={c.jewel} d="M402 96C500 122 756 122 854 96L846 180H410Z" />
          <ellipse cx="628" cy="190" rx="350" ry="48" />
        </g>
      )}
      {hat === 'crown' && (
        <g fill={c.gold} stroke={c.face} strokeWidth="12" strokeLinejoin="round">
          <path d="M372 216L336 -40L486 66L628 -100L770 66L920 -40L884 216C740 176 516 176 372 216Z" />
          <g fill={c.jewel}>
            <circle cx="628" cy="106" r="32" />
            <circle cx="462" cy="130" r="22" />
            <circle cx="794" cy="130" r="22" />
          </g>
        </g>
      )}
    </svg>
  )
}
