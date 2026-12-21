import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import DishImage from '@/components/shared/DishImage'
import { createMenuItem, updateMenuItem } from '@/api/menu.api'
import { getErrorMessage } from '@/api/errors'
import { useCategories } from '@/hooks/useMenu'
import { toast } from '@/store/toast.store'

const IMAGE_OK = /^(https?:\/\/|\/)/i

function DishForm({ dish, defaultCategoryId, onDone }) {
  const queryClient = useQueryClient()
  const { data: categories = [] } = useCategories()
  const [form, setForm] = useState({
    name: dish?.name ?? '',
    categoryId: String(dish?.categoryId ?? defaultCategoryId ?? ''),
    description: dish?.description ?? '',
    price: dish ? String(dish.price) : '',
    prep: String(dish?.avgPrepTimeMinutes ?? 10),
    imageUrl: dish?.imageUrl ?? '',
  })
  const [errors, setErrors] = useState({})
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const save = useMutation({
    mutationFn: (body) => (dish ? updateMenuItem({ id: dish.id, ...body }) : createMenuItem(body)),
    onSuccess: () => {
      toast.success(dish ? 'Dish updated.' : 'Dish added.')
      queryClient.invalidateQueries({ queryKey: ['menu-items'] })
      onDone()
    },
    onError: (e) => setErrors({ form: getErrorMessage(e) }),
  })

  function handleSubmit(event) {
    event.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Enter a name.'
    if (!form.categoryId) next.categoryId = 'Choose a category.'
    if (form.price === '' || Number(form.price) < 0 || Number.isNaN(Number(form.price))) next.price = 'Enter a price, 0 or more.'
    const prep = Number(form.prep)
    if (!Number.isInteger(prep) || prep < 1 || prep > 240) next.prep = 'Enter a whole number of minutes, 1 to 240.'
    if (form.imageUrl.trim() && !IMAGE_OK.test(form.imageUrl.trim())) next.imageUrl = 'Use a link starting with https:// or a path starting with /.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    save.mutate({
      categoryId: Number(form.categoryId),
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      imageUrl: form.imageUrl.trim() || null,
      avgPrepTimeMinutes: prep,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Input label="Name" value={form.name} onChange={set('name')} error={errors.name} maxLength={120} autoFocus />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="dish-category" className="text-sm font-bold">
          Category
        </label>
        <select
          id="dish-category"
          value={form.categoryId}
          onChange={set('categoryId')}
          aria-invalid={Boolean(errors.categoryId)}
          className="min-h-12 rounded-xl border-2 border-line bg-card px-3 outline-none focus:border-paprika"
        >
          <option value="">Choose a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.categoryId && <p role="alert" className="text-sm font-bold text-paprika">{errors.categoryId}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="dish-description" className="text-sm font-bold">
          Description (optional)
        </label>
        <textarea
          id="dish-description"
          rows={2}
          maxLength={1000}
          value={form.description}
          onChange={set('description')}
          className="rounded-xl border-2 border-line px-4 py-3 outline-none focus:border-paprika"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Price (RWF)" type="number" inputMode="decimal" min="0" value={form.price} onChange={set('price')} error={errors.price} />
        <Input label="Prep time (min)" type="number" inputMode="numeric" min="1" max="240" value={form.prep} onChange={set('prep')} error={errors.prep} />
      </div>
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <Input
            label="Photo link (optional)"
            value={form.imageUrl}
            onChange={set('imageUrl')}
            error={errors.imageUrl}
            hint="A web link, or a file in your project's public/images folder, for example /images/samosas.jpg"
          />
        </div>
        <DishImage src={form.imageUrl.trim()} name={form.name || '?'} className="mt-7 h-20 w-20 shrink-0 rounded-xl" />
      </div>
      {errors.form && <p role="alert" className="font-bold text-paprika">{errors.form}</p>}
      <Button type="submit" loading={save.isPending}>
        Save dish
      </Button>
    </form>
  )
}

// dish === null means "new dish".
export default function DishFormModal({ open, dish, defaultCategoryId, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={dish ? 'Edit dish' : 'New dish'}>
      <DishForm dish={dish} defaultCategoryId={defaultCategoryId} onDone={onClose} />
    </Modal>
  )
}

      <Select label="Category" value={form.categoryId} onChange={set('categoryId')} error={errors.categoryId}>
        <option value="">Choose a category</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Select>