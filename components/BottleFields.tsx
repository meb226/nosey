export const FIELDS = [
  ['producer', 'Producer', true],
  ['wine', 'Wine name', true],
  ['grape', 'Grape', false],
  ['region', 'Region', false],
  ['country', 'Country', false],
  ['vintage', 'Vintage', false],
  ['abv', 'ABV', false],
  ['price', 'Price', false],
  ['retailer', 'Retailer', false],
] as const

/** What is on the label and the receipt, as typed. */
export type BottleText = Record<(typeof FIELDS)[number][0], string>

export function BottleFields({
  value,
  onChange,
}: {
  value: BottleText
  onChange: (changed: Partial<BottleText>) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {FIELDS.map(([key, label, wide]) => (
        <label key={key} className={`flex flex-col gap-1.5 ${wide ? 'col-span-2' : ''}`}>
          <span className="eyebrow">{label}</span>
          <input
            className="field min-h-[46px]"
            inputMode={key === 'vintage' || key === 'abv' || key === 'price' ? 'decimal' : 'text'}
            value={value[key]}
            onChange={(e) => onChange({ [key]: e.target.value })}
          />
        </label>
      ))}
    </div>
  )
}
