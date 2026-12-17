const TONES = {
  neutral: 'bg-line text-ink',
  warm: 'bg-saffron/30 text-ink',
  good: 'bg-emerald-100 text-emerald-900',
  bad: 'bg-paprika/15 text-paprika-dark',
}

export default function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${TONES[tone]} ${className}`}>
      {children}
    </span>
  )
}