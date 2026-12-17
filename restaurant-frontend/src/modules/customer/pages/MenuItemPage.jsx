import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import DishImage from '@/components/shared/DishImage'
import ErrorState from '@/components/shared/ErrorState'
import PriceTag from '@/components/shared/PriceTag'
import QuantityStepper from '@/modules/customer/components/QuantityStepper'
import RatingStars from '@/modules/customer/components/RatingStars'
import { useItemReviews, useMenuItem, useRatingSummary } from '@/hooks/useMenu'
import { useCartStore } from '@/store/cart.store'
import { toast } from '@/store/toast.store'
import { formatDate, formatPrice } from '@/utils/format'

function ItemSkeleton() {
  return (
    <div role="status" aria-label="Loading the dish" className="flex flex-col gap-4">
      <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-5 w-1/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  )
}

export default function MenuItemPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const itemQuery = useMenuItem(id)
  const ratingQuery = useRatingSummary(id)
  const reviewsQuery = useItemReviews(id)
  const addItem = useCartStore((s) => s.addItem)
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState('')

  const item = itemQuery.data
  const rating = ratingQuery.data
  const reviews = reviewsQuery.data ?? []

  function handleAdd() {
    addItem(item, quantity, notes.trim())
    toast.success(`${item.name} added to your order`)
    navigate('/menu')
  }

  return (
    <main className="mx-auto max-w-2xl px-5 pb-10 pt-6">
      <Link to="/menu" className="text-sm font-bold text-paprika underline">
        ← Back to the menu
      </Link>

      <div className="mt-4">
        {itemQuery.isPending ? (
          <ItemSkeleton />
        ) : itemQuery.isError ? (
          itemQuery.error?.response?.status === 404 ? (
            <ErrorState error={new Error('not found')} />
          ) : (
            <ErrorState error={itemQuery.error} onRetry={itemQuery.refetch} />
          )
        ) : (
          <div className="flex flex-col gap-5">
            <DishImage src={item.imageUrl} name={item.name} className="aspect-[4/3] w-full rounded-2xl text-6xl" />

            <div className="flex flex-col gap-2">
              <h1 className="text-4xl font-semibold">{item.name}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <PriceTag amount={item.price} className="text-xl" />
                <span className="text-sm text-muted">About {item.avgPrepTimeMinutes} min</span>
                {rating?.reviewCount > 0 && (
                  <span className="flex items-center gap-2 text-sm">
                    <RatingStars value={rating.averageRating} />
                    {rating.averageRating.toFixed(1)} ({rating.reviewCount})
                  </span>
                )}
              </div>
              {item.description && <p className="leading-relaxed">{item.description}</p>}
            </div>

            {item.available ? (
              <div className="flex flex-col gap-4 rounded-2xl border border-line bg-card p-5">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="notes" className="text-sm font-bold">
                    Note for the kitchen (optional)
                  </label>
                  <textarea
                    id="notes"
                    rows={2}
                    maxLength={255}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="No onions, extra sauce…"
                    className="w-full rounded-xl border-2 border-line px-4 py-3 outline-none focus:border-paprika"
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <QuantityStepper value={quantity} min={1} label={item.name} onChange={setQuantity} />
                  <Button onClick={handleAdd}>Add · {formatPrice(item.price * quantity)}</Button>
                </div>
              </div>
            ) : (
              <p className="rounded-2xl border border-line bg-card p-5 font-bold text-muted">Sold out today</p>
            )}

            {reviews.length > 0 && (
              <section className="flex flex-col gap-3 pt-2">
                <h2 className="text-2xl font-semibold">What guests say</h2>
                <ul className="flex flex-col gap-3">
                  {reviews.map((review) => (
                    <li key={review.id} className="rounded-2xl border border-line bg-card p-4">
                      <div className="flex items-center justify-between">
                        <RatingStars value={review.rating} />
                        <span className="text-xs text-muted">{formatDate(review.createdAt)}</span>
                      </div>
                      {review.comment && <p className="mt-2 leading-relaxed">{review.comment}</p>}
                      <p className="mt-2 text-xs font-bold text-muted">Verified order</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  )
}