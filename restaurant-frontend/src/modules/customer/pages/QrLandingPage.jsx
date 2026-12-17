import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import Spinner from '@/components/ui/Spinner'
import { resolveTable } from '@/api/table.api'
import { getErrorMessage } from '@/api/errors'
import { RESTAURANT } from '@/config/restaurant'
import { useCartStore } from '@/store/cart.store'

export default function QrLandingPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const setTable = useCartStore((s) => s.setTable)

  const { data, isError, error } = useQuery({
    queryKey: ['table', token],
    queryFn: () => resolveTable(token),
    retry: false,
    staleTime: Infinity,
  })

  useEffect(() => {
    if (data) {
      setTable(token, data.tableNumber)
      navigate('/menu', { replace: true })
    }
  }, [data, token, setTable, navigate])

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="font-display text-2xl font-bold text-paprika">{RESTAURANT.name}</span>
      {isError ? (
        <>
          <h1 className="text-3xl font-semibold">We couldn't find your table</h1>
          <p className="text-muted">
            {error?.response
              ? "This QR code isn't recognised. Ask a member of staff for help, or order for takeaway or delivery."
              : getErrorMessage(error)}
          </p>
          <Link to="/menu" className="inline-flex min-h-12 items-center rounded-full bg-paprika px-7 font-bold text-white hover:bg-paprika-dark">
            See the menu
          </Link>
        </>
      ) : (
        <>
          <Spinner className="h-8 w-8 text-paprika" />
          <p className="text-muted">Finding your table…</p>
        </>
      )}
    </main>
  )
}