import palette from '@/palette.json'

const c = palette.nosey

/** The glass from the logo, drawn so its parts can move. The motion is in globals.css. */
export function Nosey({ mood = 'idle' }: { mood?: 'idle' | 'sniff' | 'busy' }) {
  return (
    <svg viewBox="150 100 956 956" className={`nosey nosey-${mood} h-full w-full`} aria-hidden>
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
      <ellipse className="nosey-eye" cx="500" cy="448" rx="31" ry="52" fill={c.face} />
      <g fill="none" stroke={c.face} strokeLinecap="round">
        <path d="M716 463C745 432 795 430 823 457" strokeWidth="23" />
        <path d="M636 742C670 748 700 730 715 709" strokeWidth="19" />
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
    </svg>
  )
}
