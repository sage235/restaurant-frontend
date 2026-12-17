import { useState } from 'react'

// Shows the dish photo, or a soft tile with the dish's first letter when there is no photo yet.
export default function DishImage({ src, name, className = '' }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center bg-slot font-display text-3xl text-muted ${className}`}
      >
        {name?.[0]}
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  )
}