export default function CategoryTabs({ categories, activeId, onSelect }) {
  return (
    <div role="tablist" aria-label="Menu categories" className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none]">
      {categories.map((c) => {
        const active = c.id === activeId
        return (
          <button
            key={c.id}
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(c.id)}
            className={`min-h-11 shrink-0 rounded-full px-5 text-sm font-bold transition-colors ${
              active ? 'bg-paprika text-white' : 'border border-ink/30 hover:border-ink'
            }`}
          >
            {c.name}
          </button>
        )
      })}
    </div>
  )
}