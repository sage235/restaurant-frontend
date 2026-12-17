const LENGTH = 6

export default function OtpInput({ value, onChange, onComplete, disabled, invalid, id }) {
  function handleChange(event) {
    const next = event.target.value.replace(/\D/g, '').slice(0, LENGTH)
    onChange(next)
    if (next.length === LENGTH) onComplete?.(next)
  }

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={LENGTH}
      value={value}
      onChange={handleChange}
      disabled={disabled}
      aria-invalid={invalid}
      aria-label="6-digit code"
      placeholder="••••••"
      className={`min-h-16 w-full rounded-xl border-2 bg-card text-center font-display text-3xl tracking-[0.5em] outline-none transition-colors focus:border-paprika disabled:opacity-60 ${invalid ? 'border-paprika' : 'border-line'}`}
    />
  )
}