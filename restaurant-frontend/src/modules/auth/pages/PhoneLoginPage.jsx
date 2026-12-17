import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import AuthShell from '@/modules/auth/components/AuthShell'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { requestOtp } from '@/api/auth.api'
import { getErrorMessage } from '@/api/errors'
import { getHomeRoute } from '@/constants/roles'
import { useAuth } from '@/hooks/useAuth'
import { isValidPhone, normalizePhone } from '@/utils/phone'

export default function PhoneLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user } = useAuth()
  const [raw, setRaw] = useState('')
  const [fieldError, setFieldError] = useState('')

  const phone = normalizePhone(raw)

  const sendCode = useMutation({
    mutationFn: requestOtp,
    onSuccess: () => navigate('/verify', { state: { phone, from: location.state?.from } }),
  })

  if (isAuthenticated) return <Navigate to={getHomeRoute(user.roles)} replace />

  function handleSubmit(event) {
    event.preventDefault()
    if (!isValidPhone(phone)) {
      setFieldError('Enter a valid phone number, for example 0788 123 456.')
      return
    }
    setFieldError('')
    sendCode.mutate(phone)
  }

  return (
    <AuthShell title="Sign in" subtitle="Enter your phone number and we'll text you a 6-digit code.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <Input
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          autoFocus
          placeholder="0788 123 456"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          hint="Rwandan numbers can start with 07. For other countries, start with + and the country code."
          error={fieldError || (sendCode.isError ? getErrorMessage(sendCode.error) : '')}
        />
        <Button type="submit" loading={sendCode.isPending}>
          Send my code
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        You don't need an account to order.{' '}
        <Link to="/" className="font-bold text-paprika underline">
          Continue as a guest
        </Link>
      </p>
    </AuthShell>
  )
}