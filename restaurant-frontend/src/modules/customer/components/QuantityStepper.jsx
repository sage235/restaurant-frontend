const BUTTON =
  'flex h-11 w-11 items-center justify-center rounded-full border-2 border-line bg-card text-xl font-bold transition-colors hover:border-paprika disabled:opacity-40'

export default function QuantityStepper({ value, onChange, label, min = 0, max = 20 }) {
  return (
    <div className="inline-flex items-center gap-2" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" className={BUTTON} aria-label={`Remove one ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="w-6 text-center font-bold" aria-live="polite">
        {value}
      </span>
      <button type="button" className={BUTTON} aria-label={`Add one ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  )
}