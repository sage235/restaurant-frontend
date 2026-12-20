import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import ConfirmModal from '@/components/ui/ConfirmModal'
import Skeleton from '@/components/ui/Skeleton'
import DishImage from '@/components/shared/DishImage'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import PriceTag from '@/components/shared/PriceTag'
import CategoryFormModal from '@/modules/manager/components/CategoryFormModal'
import DishFormModal from '@/modules/manager/components/DishFormModal'
import { deleteCategory, deleteMenuItem, setItemAvailability } from '@/api/menu.api'
import { getErrorMessage } from '@/api/errors'
import { useCategories, useMenuItems } from '@/hooks/useMenu'
import { toast } from '@/store/toast.store'

function Switch({ checked, onChange, label, disabled }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60 ${checked ? 'bg-paprika' : 'bg-line'}`}
    >
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  )
}

export default function MenuManagementPage() {
  const queryClient = useQueryClient()
  const categories = useCategories()
  const items = useMenuItems()
  const [categoryForm, setCategoryForm] = useState(undefined) // undefined = closed, null = new, object = edit
  const [dishForm, setDishForm] = useState(undefined)
  const [dishCategory, setDishCategory] = useState(null)
  const [deleting, setDeleting] = useState(null) // { type: 'dish' | 'category', record }

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['menu-items'] })
    queryClient.invalidateQueries({ queryKey: ['categories'] })
  }

  const toggle = useMutation({
    mutationFn: setItemAvailability,
    onSuccess: refresh,
    onError: (e) => toast.error(getErrorMessage(e)),
  })
  const remove = useMutation({
    mutationFn: ({ type, record }) => (type === 'dish' ? deleteMenuItem(record.id) : deleteCategory(record.id)),
    onSuccess: () => {
      toast.success('Deleted.')
      refresh()
      setDeleting(null)
    },
    onError: (e) => {
      toast.error(getErrorMessage(e)) // for example: a dish that already has orders can only be hidden, not deleted
      setDeleting(null)
    },
  })

  const loading = categories.isPending || items.isPending
  const failed = (categories.isError && !categories.data) || (items.isError && !items.data)
  const dishes = items.data ?? []

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold">Menu</h1>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setCategoryForm(null)}>
            New category
          </Button>
          <Button
            onClick={() => {
              setDishCategory(null)
              setDishForm(null)
            }}
            disabled={(categories.data ?? []).length === 0}
          >
            New dish
          </Button>
        </div>
      </div>

      {loading ? (
        <div role="status" aria-label="Loading the menu" className="flex flex-col gap-3">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      ) : failed ? (
        <ErrorState error={categories.error ?? items.error} onRetry={() => { categories.refetch(); items.refetch() }} />
      ) : categories.data.length === 0 ? (
        <EmptyState title="Start with a category" text="Create a category such as Starters or Drinks, then add dishes to it.">
          <Button onClick={() => setCategoryForm(null)}>New category</Button>
        </EmptyState>
      ) : (
        categories.data.map((category) => {
          const inCategory = dishes.filter((d) => d.categoryId === category.id).sort((a, b) => a.name.localeCompare(b.name))
          return (
            <section key={category.id} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                <h2 className="text-2xl font-semibold">
                  {category.name} <span className="text-base font-normal text-muted">· {inCategory.length}</span>
                </h2>
                <div className="flex gap-1">
                  <button onClick={() => { setDishCategory(category.id); setDishForm(null) }} className="min-h-11 px-3 text-sm font-bold text-paprika underline">
                    Add dish
                  </button>
                  <button onClick={() => setCategoryForm(category)} className="min-h-11 px-3 text-sm font-bold underline">
                    Edit
                  </button>
                  <button onClick={() => setDeleting({ type: 'category', record: category })} className="min-h-11 px-3 text-sm font-bold text-muted underline">
                    Delete
                  </button>
                </div>
              </div>

              {inCategory.length === 0 ? (
                <p className="py-4 text-muted">No dishes in this category yet.</p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {inCategory.map((dish) => (
                    <li key={dish.id} className="flex items-center gap-4 rounded-2xl border border-line bg-card p-3">
                      <DishImage src={dish.imageUrl} name={dish.name} className="h-16 w-16 shrink-0 rounded-xl text-xl" />
                      <div className="min-w-0 flex-1">
                        <b className="block truncate">{dish.name}</b>
                        <span className="text-sm text-muted">
                          <PriceTag amount={dish.price} className="font-normal" /> · {dish.avgPrepTimeMinutes} min
                          {!dish.available && dish.unavailableReason ? ` · ${dish.unavailableReason}` : ''}
                        </span>
                      </div>
                      <label className="flex shrink-0 items-center gap-2 text-sm">
                        <span className="hidden sm:inline">{dish.available ? 'Available' : 'Hidden'}</span>
                        <Switch
                          checked={dish.available}
                          label={`${dish.name} is ${dish.available ? 'available' : 'hidden'}`}
                          disabled={toggle.isPending && toggle.variables?.id === dish.id}
                          onChange={() => toggle.mutate({ id: dish.id, available: !dish.available })}
                        />
                      </label>
                      <div className="flex shrink-0">
                        <button onClick={() => setDishForm(dish)} className="min-h-11 px-3 text-sm font-bold underline">
                          Edit
                        </button>
                        <button onClick={() => setDeleting({ type: 'dish', record: dish })} className="min-h-11 px-3 text-sm font-bold text-muted underline">
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })
      )}

      <CategoryFormModal open={categoryForm !== undefined} category={categoryForm ?? null} onClose={() => setCategoryForm(undefined)} />
      <DishFormModal open={dishForm !== undefined} dish={dishForm ?? null} defaultCategoryId={dishCategory} onClose={() => setDishForm(undefined)} />
      <ConfirmModal
        open={Boolean(deleting)}
        title={deleting ? `Delete ${deleting.type === 'dish' ? 'this dish' : 'this category'}?` : ''}
        text={
          deleting?.type === 'dish'
            ? `“${deleting.record.name}” will be removed from the menu. A dish that has already been ordered can't be deleted. Hide it instead with the switch.`
            : deleting
              ? `“${deleting.record.name}” will be removed. A category that still has dishes can't be deleted.`
              : ''
        }
        confirmLabel="Delete"
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      />
    </main>
  )
}