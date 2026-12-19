export default function OrderColumn({ title, count, children }) {
  return (
    <section className="flex flex-col gap-3.5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <span className="text-cream/70">{count === 0 ? 'None' : count}</span>
      </div>
      {count === 0 ? (
        <p className="rounded-2xl border border-white/10 px-4 py-8 text-center text-cream/60">Nothing here</p>
      ) : (
        children
      )}
    </section>
  )
}