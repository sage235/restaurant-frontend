import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import AuthShell from '@/modules/auth/components/AuthShell'
import Button from '@/components/ui/Button'
import OtpInput from '@/components/ui/OtpInput'
import { requestOtp, verifyOtp } from '@/api/auth.api'
import { getErrorMessage } from '@/api/errors'
import { getHomeRoute } from '@/constants/roles'
import { useAuth } from '@/hooks/useAuth'
import { toast } from '@/store/toast.store'
import { decodeJwt } from '@/utils/jwt'
import { maskPhone } from '@/utils/phone'

const RESEND_SECONDS = 60 // matches app.otp.resend-cooldown-seconds on the backend

export default function VerifyOtpPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { login } = useAuth()
  const phone = state?.phone
  const from = state?.from

  const [code, setCode] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (secondsLeft <= 0) return undefined
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  const verify = useMutation({
    mutationFn: (value) => verifyOtp(phone, value),
    onSuccess: (tokens) => {
      login(tokens)
      const roles = decodeJwt(tokens.accessToken)?.roles ?? []
      navigate(from ?? getHomeRoute(roles), { replace: true })
    },
    onError: () => setCode(''),
  })

  const resend = useMutation({
    mutationFn: () => requestOtp(phone),
    onSuccess: () => {
      setSecondsLeft(RESEND_SECONDS)
      toast.success('A new code is on its way.')
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  if (!phone) return <Navigate to="/login" replace />

  function submit(value) {
    if (value.length === 6 && !verify.isPending) verify.mutate(value)
  }

  return (
    <AuthShell title="Enter your code" subtitle={`We sent a 6-digit code to ${maskPhone(phone)}.`}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit(code)
        }}
        className="flex flex-col gap-5"
      >
        <OtpInput
          value={code}
          onChange={setCode}
          onComplete={submit}
          disabled={verify.isPending}
          invalid={verify.isError}
        />
        {verify.isError && (
          <p role="alert" className="text-center text-sm font-bold text-paprika">
            {getErrorMessage(verify.error)}
          </p>
        )}
        <Button type="submit" loading={verify.isPending} disabled={code.length !== 6}>
          Verify and continue
        </Button>
      </form>
      <div className="flex flex-col items-center gap-3">
        <Button
          variant="ghost"
          disabled={secondsLeft > 0}
          loading={resend.isPending}
          onClick={() => resend.mutate()}
        >
          {secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : 'Resend code'}
        </Button>
        <Link to="/login" className="text-sm font-bold text-paprika underline">
          Use a different number
        </Link>
      </div>
    </AuthShell>
  )
}