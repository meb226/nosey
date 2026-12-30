import palette from '@/palette.json'

const c = palette.films
const W = 54
const H = 36

/** A flag of three upright stripes on a pole standing on x and y, rippling. */
export function Flag({ x, y, tall, stripes }: { x: number; y: number; tall: number; stripes: [string, string, string] }) {
  const top = y - tall + 4
  // The same wave along the top and the bottom, so the cloth keeps its height.
  const wave = (from: number, to: number, down: number) =>
    Array.from({ length: 13 }, (_, i) => {
      const at = from + ((to - from) * i) / 12
      return `${(x + at).toFixed(1)} ${(top + down - 3.5 * Math.sin((at / W) * Math.PI * 2)).toFixed(1)}`
    })
  const cloth = (from: number, to: number) => `M${[...wave(from, to, 0), ...wave(from, to, H).reverse()].join(' L')} Z`
  const ink = { stroke: c.ink, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

  return (
    <>
      <g className="film-flag" style={{ transformOrigin: `${x}px ${top + H / 2}px` }}>
        {stripes.map((fill, i) => (
          <path key={i} d={cloth((W * i) / 3, (W * (i + 1)) / 3)} fill={fill} />
        ))}
        <path d={cloth(0, W)} fill="none" {...ink} strokeWidth="3" />
      </g>
      <path d={`M${x} ${y} V${y - tall}`} {...ink} strokeWidth="5" />
      <circle cx={x} cy={y - tall - 3} r="5" fill={c.gold} {...ink} strokeWidth="2.5" />
    </>
  )
}
