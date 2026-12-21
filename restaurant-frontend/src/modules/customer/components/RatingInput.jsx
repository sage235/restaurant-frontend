export default function RatingInput({ value = 0, onChange, label = 'Rating', disabled = false }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => {
        const active = n <= value
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
            disabled={disabled}
            onClick={() => onChange(n)}
            className="rounded-lg p-1 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-paprika disabled:opacity-60"
          >
            <svg
              viewBox="0 0 20 20"
              className={`h-8 w-8 ${active ? 'fill-saffron' : 'fill-line'}`}
              aria-hidden="true"
            >
              <path d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L1.4 7.8l6-.8z" />
            </svg>
          </button>
        )
      })}
    </div>
  )
}
