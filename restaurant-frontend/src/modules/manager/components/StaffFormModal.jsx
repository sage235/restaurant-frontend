import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { createStaff, updateStaff } from '@/api/user.api'
import { getErrorMessage } from '@/api/errors'
import { toast } from '@/store/toast.store'
import { isValidPhone, normalizePhone } from '@/utils/phone'

const ROLE_OPTIONS = [
  ['MANAGER', 'Manager', 'Everything'],
  ['KITCHEN', 'Kitchen', 'Prepares orders'],
  ['SERVER', 'Server', 'Serves tables and takes payment'],
  ['DRIVER', 'Driver', 'Delivers orders'],
]

function StaffForm({ person, onDone }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(person?.fullName ?? '')
  const [phone, setPhone] = useState('')
  const [roles, setRoles] = useState(person?.roles ?? [])
  const [errors, setErrors] = useState({})

  const save = useMutation({
    mutationFn: (body) => (person ? updateStaff({ id: person.id, ...body }) : createStaff(body)),
    onSuccess: () => {
      toast.success(person ? 'Saved.' : 'Staff member added. They can now sign in with their phone number.')
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      onDone()
    },
    onError: (e) => setErrors({ form: getErrorMessage(e) }),
  })

  const toggleRole = (role) => setRoles((r) => (r.includes(role) ? r.filter((x) => x !== role) : [...r, role]))

  function handleSubmit(event) {
    event.preventDefault()
    const next = {}
    if (name.trim().length < 2) next.name = 'Enter a name.'
    if (!person && !isValidPhone(normalizePhone(phone))) next.phone = 'Enter a valid phone number.'
    if (roles.length === 0) next.roles = 'Choose at least one role.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    save.mutate(person ? { fullName: name.trim(), roles } : { fullName: name.trim(), phone: normalizePhone(phone), roles })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoFocus />
      {!person && (
        <Input
          label="Phone number"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
          hint="There is no password. They sign in with a code sent to this number."
        />
      )}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold">Role</legend>
        {ROLE_OPTIONS.map(([value, label, hint]) => (
          <label key={value} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 ${roles.includes(value) ? 'border-paprika' : 'border-line'}`}>
            <input type="checkbox" checked={roles.includes(value)} onChange={() => toggleRole(value)} className="h-5 w-5 accent-paprika" />
            <span>
              <b>{label}</b>
              <span className="block text-sm text-muted">{hint}</span>
            </span>
          </label>
        ))}
        {errors.roles && <p role="alert" className="text-sm font-bold text-paprika">{errors.roles}</p>}
      </fieldset>
      {errors.form && <p role="alert" className="font-bold text-paprika">{errors.form}</p>}
      <Button type="submit" loading={save.isPending}>
        {person ? 'Save changes' : 'Add staff member'}
      </Button>
    </form>
  )
}

export default function StaffFormModal({ open, person, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={person ? 'Edit staff member' : 'Add a staff member'}>
      <StaffForm person={person} onDone={onClose} />
    </Modal>
  )
}