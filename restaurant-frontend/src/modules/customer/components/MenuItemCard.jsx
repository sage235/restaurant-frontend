import { Link } from 'react-router-dom'
import DishImage from '@/components/shared/DishImage'
import PriceTag from '@/components/shared/PriceTag'
import QuantityStepper from '@/modules/customer/components/QuantityStepper'
import { useCartStore } from '@/store/cart.store'

export default function MenuItemCard({ item }) {
  const quantity = useCartStore((s) => s.items.find((i) => i.menuItemId === item.id)?.quantity ?? 0)
  const addItem = useCartStore((s) => s.addItem)
  const setQuantity = useCartStore((s) => s.setQuantity)
  const soldOut = !item.available

  return (
    <article className={`flex gap-4 rounded-2xl border border-line bg-card p-4 ${soldOut ? 'opacity-60' : ''}`}>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="text-lg font-semibold leading-snug">
          <Link to={`/menu/${item.id}`} className="hover:text-paprika">
            {item.name}
          </Link>
        </h3>
        {item.description && <p className="line-clamp-2 text-sm text-muted">{item.description}</p>}
        <PriceTag amount={item.price} />
        <div className="mt-auto pt-2">
          {soldOut ? (
            <span className="text-sm font-bold text-muted">Sold out today</span>
          ) : quantity === 0 ? (
            <button
              onClick={() => addItem(item)}
              className="min-h-11 rounded-full bg-paprika px-6 text-sm font-bold text-white transition-colors hover:bg-paprika-dark"
            >
              Add
            </button>
          ) : (
            <QuantityStepper value={quantity} label={item.name} onChange={(q) => setQuantity(item.id, q)} />
          )}
        </div>
      </div>
      <DishImage src={item.imageUrl} name={item.name} className="h-24 w-24 shrink-0 self-start rounded-xl" />
    </article>
  )
}