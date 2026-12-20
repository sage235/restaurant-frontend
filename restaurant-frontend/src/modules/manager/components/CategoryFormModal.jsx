import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { createCategory, updateCategory } from '@/api/menu.api'
import { getErrorMessage } from '@/api/errors'
import { toast } from '@/store/toast.store'

// The form lives inside Modal's children, which only exist while it is open, so its fields reset every time.
function CategoryForm({ category, onDone }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(category?.name ?? '')
  const [order, setOrder] = useState(String(category?.displayOrder ?? 0))
  const [error, setError] = useState('')

  const save = useMutation({
    mutationFn: (body) => (category ? updateCategory({ id: category.id, ...body }) : createCategory(body)),
    onSuccess: () => {
      toast.success(category ? 'Category updated.' : 'Category added.')
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.invalidateQueries({ queryKey: ['menu-items'] })
      onDone()
    },
    onError: (e) => setError(getErrorMessage(e)),
  })

  function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) return setError('Enter a name.')
    if (!Number.isInteger(Number(order)) || Number(order) < 0) return setError('The position must be a whole number, 0 or more.')
    setError('')
    save.mutate({ name: name.trim(), displayOrder: Number(order) })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoFocus />
      <Input label="Position" type="number" min="0" value={order} onChange={(e) => setOrder(e.target.value)} hint="Lower numbers appear first on the menu." />
      {error && (
        <p role="alert" className="font-bold text-paprika">
          {error}
        </p>
      )}
      <Button type="submit" loading={save.isPending}>
        Save
      </Button>
    </form>
  )
}

export default function CategoryFormModal({ open, category, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={category ? 'Edit category' : 'New category'}>
      <CategoryForm category={category} onDone={onClose} />
    </Modal>
  )
}