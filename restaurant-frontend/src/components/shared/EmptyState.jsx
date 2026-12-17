export default function EmptyState({ title, text, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-card px-6 py-12 text-center">
      <h2 className="text-2xl font-semibold">{title}</h2>
      {text && <p className="max-w-sm text-muted">{text}</p>}
      {children}
    </div>
  )
}