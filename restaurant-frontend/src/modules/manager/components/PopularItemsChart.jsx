export default function PopularItemsChart({ items }) {
  const max = Math.max(...items.map((i) => i.totalQuantitySold), 1)
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((item) => (
        <li key={item.menuItemId} className="flex flex-col gap-1.5">
          <div className="flex justify-between text-sm">
            <span>{item.name}</span>
            <b>{item.totalQuantitySold}</b>
          </div>
          <div className="h-2 rounded bg-line">
            <div className="h-2 rounded bg-paprika" style={{ width: `${(item.totalQuantitySold / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}