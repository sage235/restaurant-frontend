import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import ConfirmModal from '@/components/ui/ConfirmModal'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import StaffFormModal from '@/modules/manager/components/StaffFormModal'
import { activateStaff, deactivateStaff, listStaff } from '@/api/user.api'
import { getErrorMessage } from '@/api/errors'
import { useAuth } from '@/hooks/useAuth'
import { toast } from '@/store/toast.store'

const ROLE_LABEL = { MANAGER: 'Manager', KITCHEN: 'Kitchen', SERVER: 'Server', DRIVER: 'Driver' }

export default function StaffPage() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const query = useQuery({ queryKey: ['staff'], queryFn: listStaff, retry: 1 })
  const [form, setForm] = useState(undefined) // undefined = closed, null = new, object = edit
  const [deactivating, setDeactivating] = useState(null)

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['staff'] })
  const deactivate = useMutation({
    mutationFn: deactivateStaff,
    onSuccess: () => {
      toast.success('Deactivated.')
      setDeactivating(null)
      refresh()
    },
    onError: (e) => {
      toast.error(getErrorMessage(e))
      setDeactivating(null)
    },
  })
  const activate = useMutation({
    mutationFn: activateStaff,
    onSuccess: () => {
      toast.success('Reactivated.')
      refresh()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const staff = [...(query.data ?? [])].sort((a, b) => Number(b.active) - Number(a.active) || (a.fullName ?? '').localeCompare(b.fullName ?? ''))

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold">Staff</h1>
        <Button onClick={() => setForm(null)}>Add staff member</Button>
      </div>

      {query.isPending ? (
        <div role="status" aria-label="Loading staff" className="flex flex-col gap-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      ) : query.isError && !query.data ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : staff.length === 0 ? (
        <EmptyState title="No staff yet" text="Add your team so they can sign in." />
      ) : (
        <ul className="flex flex-col gap-3">
          {staff.map((person) => {
            const isMe = String(person.id) === String(user?.id)
            return (
              <li key={person.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-5 ${person.active ? '' : 'opacity-60'}`}>
                <div>
                  <b className="text-lg">{person.fullName ?? person.phone}</b>
                  {isMe && <span className="ml-2 text-sm text-muted">(you)</span>}
                  <p className="text-sm text-muted">{person.phone}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {person.roles.map((r) => (
                      <Badge key={r}>{ROLE_LABEL[r] ?? r}</Badge>
                    ))}
                    {!person.active && <Badge tone="bad">Deactivated</Badge>}
                  </div>
                </div>
                {!isMe && (
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => setForm(person)}>
                      Edit
                    </Button>
                    {person.active ? (
                      <Button variant="ghost" onClick={() => setDeactivating(person)}>
                        Deactivate
                      </Button>
                    ) : (
                      <Button variant="ghost" loading={activate.isPending && activate.variables === person.id} onClick={() => activate.mutate(person.id)}>
                        Reactivate
                      </Button>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <StaffFormModal open={form !== undefined} person={form ?? null} onClose={() => setForm(undefined)} />
      <ConfirmModal
        open={Boolean(deactivating)}
        title={`Deactivate ${deactivating?.fullName ?? 'this person'}?`}
        text="They won't be able to sign in again. Someone who is already signed in can keep working until their session ends, which is within 30 minutes."
        confirmLabel="Deactivate"
        loading={deactivate.isPending}
        onConfirm={() => deactivate.mutate(deactivating.id)}
        onClose={() => setDeactivating(null)}
      />
    </main>
  )
}