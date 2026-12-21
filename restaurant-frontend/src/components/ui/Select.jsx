import { useId } from 'react'

export default function Select({ label, hideLabel = false, error, hint, children, ...props }) {
  const id = useId()
  const messageId = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-sm font-bold'}>
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={messageId}
        className={`min-h-12 w-full rounded-xl border-2 bg-card px-3 outline-none transition-colors focus:border-paprika disabled:opacity-60 ${error ? 'border-paprika' : 'border-line'}`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p id={messageId} role="alert" className="text-sm font-bold text-paprika">
          {error}
        </p>
      ) : (
        hint && (
          <p id={messageId} className="text-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  )
}