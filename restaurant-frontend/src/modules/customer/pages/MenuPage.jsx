import { useMemo, useState } from 'react'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import CategoryTabs from '@/modules/customer/components/CategoryTabs'
import MenuItemCard from '@/modules/customer/components/MenuItemCard'
import MenuSkeleton from '@/modules/customer/components/MenuSkeleton'
import { useCategories, useMenuItems } from '@/hooks/useMenu'

export default function MenuPage() {
  const categoriesQuery = useCategories()
  const itemsQuery = useMenuItems()
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')

  const categories = categoriesQuery.data
  const items = itemsQuery.data
  const isLoading = categoriesQuery.isPending || itemsQuery.isPending
  const error = categoriesQuery.error || itemsQuery.error

  // Only show categories that actually have dishes.
  const tabs = useMemo(() => {
    if (!categories || !items) return []
    const used = new Set(items.map((i) => i.categoryId))
    return categories.filter((c) => used.has(c.id))
  }, [categories, items])

  const activeId = selected ?? tabs[0]?.id
  const searching = query.trim().length > 0

  const list = useMemo(() => {
    if (!items) return []
    const q = query.trim().toLowerCase()
    const base = searching
      ? items.filter((i) => i.name.toLowerCase().includes(q) || (i.description ?? '').toLowerCase().includes(q))
      : items.filter((i) => i.categoryId === activeId)
    return [...base].sort((a, b) => Number(b.available) - Number(a.available)) // sold-out dishes last
  }, [items, query, searching, activeId])

  return (
    <main className="mx-auto max-w-5xl px-5 pb-8">
      <h1 className="pt-8 text-4xl font-semibold">Our menu</h1>

      {isLoading ? (
        <div className="pt-6">
          <MenuSkeleton />
        </div>
      ) : error ? (
        <div className="pt-6">
          <ErrorState
            error={error}
            onRetry={() => {
              categoriesQuery.refetch()
              itemsQuery.refetch()
            }}
          />
        </div>
      ) : tabs.length === 0 ? (
        <div className="pt-6">
          <EmptyState title="The menu is on its way" text="We're getting things ready. Please check back soon." />
        </div>
      ) : (
        <>
          <div className="sticky top-16 z-10 -mx-5 flex flex-col gap-3 bg-cream px-5 pb-3 pt-4">
            <label className="sr-only" htmlFor="menu-search">
              Search the menu
            </label>
            <input
              id="menu-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes"
              className="min-h-12 w-full rounded-xl border-2 border-line bg-card px-4 outline-none focus:border-paprika"
            />
            {!searching && <CategoryTabs categories={tabs} activeId={activeId} onSelect={setSelected} />}
          </div>

          {list.length === 0 ? (
            <EmptyState title="Nothing found" text={searching ? `No dishes match "${query.trim()}".` : 'Nothing here yet.'} />
          ) : (
            <ul className="mt-2 grid gap-3 md:grid-cols-2">
              {list.map((item) => (
                <li key={item.id}>
                  <MenuItemCard item={item} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  )
}