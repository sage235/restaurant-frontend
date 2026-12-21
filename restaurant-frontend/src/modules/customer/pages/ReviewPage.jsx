import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import ErrorState from '@/components/shared/ErrorState'
import RatingInput from '@/modules/customer/components/RatingInput'
import RatingStars from '@/modules/customer/components/RatingStars'
import { getOrder } from '@/api/order.api'
import { createReview } from '@/api/review.api'
import { getErrorMessage } from '@/api/errors'
import { useOrderReviews } from '@/hooks/useOrders'
import { toast } from '@/store/toast.store'

const REVIEWABLE = ['SERVED', 'PICKED_UP', 'DELIVERED', 'COMPLETED']

function ReviewForm({ orderId, item }) {
  const queryClient = useQueryClient()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  const send = useMutation({
    mutationFn: () => createReview({ orderId: Number(orderId), menuItemId: item.id, rating, comment: comment.trim() || null }),
    onSuccess: () => {
      toast.success('Thank you for your review.')
      queryClient.invalidateQueries({ queryKey: ['order-reviews', String(orderId)] })
      // The public menu shows the average and the reviews, so refresh them too.
      queryClient.invalidateQueries({ queryKey: ['rating-summary', String(item.id)] })
      queryClient.invalidateQueries({ queryKey: ['item-reviews', String(item.id)] })
    },
    onError: (e) => setError(getErrorMessage(e)),
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setError('')
        send.mutate()
      }}
      className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5"
    >
      <h2 className="text-xl font-semibold">{item.name}</h2>
      <RatingInput value={rating} onChange={setRating} label={`Rating for ${item.name}`} disabled={send.isPending} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`comment-${item.id}`} className="text-sm font-bold">
          Comment (optional)
        </label>
        <textarea
          id={`comment-${item.id}`}
          rows={2}
          maxLength={2000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="rounded-xl border-2 border-line px-4 py-3 outline-none focus:border-paprika"
        />
      </div>
      {error && (
        <p role="alert" className="font-bold text-paprika">
          {error}
        </p>
      )}
      <Button type="submit" className="self-start" loading={send.isPending} disabled={rating === 0}>
        Send review
      </Button>
    </form>
  )
}

export default function ReviewPage() {
  const { id } = useParams()
  const orderQuery = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id), retry: false })
  const reviewsQuery = useOrderReviews(id)

  const order = orderQuery.data
  const reviewed = new Map((reviewsQuery.data ?? []).map((r) => [r.menuItemId, r]))

  // One entry per dish, even if it was ordered on several lines.
  const items = order
    ? [...new Map(order.items.map((i) => [i.menuItemId, { id: i.menuItemId, name: i.menuItemName }])).values()]
    : []

  let body
  if (orderQuery.isError && [403, 404].includes(orderQuery.error?.response?.status)) {
    body = <p className="rounded-2xl border border-line bg-card p-5 font-bold">You can only review your own orders.</p>
  } else if (orderQuery.isError) {
    body = <ErrorState error={orderQuery.error} onRetry={orderQuery.refetch} />
  } else if (orderQuery.isPending || reviewsQuery.isPending) {
    body = (
      <div role="status" aria-label="Loading" className="flex flex-col gap-4">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    )
  } else if (!REVIEWABLE.includes(order.status)) {
    body = (
      <p className="rounded-2xl border border-line bg-card p-5">
        You can review your order once it has been served, picked up or delivered.
      </p>
    )
  } else {
    body = (
      <div className="flex flex-col gap-4">
        {items.map((item) => {
          const review = reviewed.get(item.id)
          return review ? (
            <section key={item.id} className="flex flex-col gap-2 rounded-2xl border border-line bg-card p-5">
              <h2 className="text-xl font-semibold">{item.name}</h2>
              <RatingStars value={review.rating} />
              {review.comment && <p>{review.comment}</p>}
              <p className="text-sm text-muted">Thank you, your review is on the menu.</p>
            </section>
          ) : (
            <ReviewForm key={item.id} orderId={id} item={item} />
          )
        })}
      </div>
    )
  }

  return (
    <main className="mx-auto max-w-2xl px-5 pb-10 pt-8">
      <Link to={`/orders/${id}`} className="text-sm font-bold text-paprika underline">
        ← Back to your order
      </Link>
      <h1 className="mb-6 mt-3 text-4xl font-semibold">Rate your meal</h1>
      {body}
    </main>
  )
}