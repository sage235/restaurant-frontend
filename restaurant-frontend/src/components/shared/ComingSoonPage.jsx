import { useNavigate } from 'react-router-dom'
import Button from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'

export default function ComingSoonPage({ title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center gap-4 px-6">
      <h1 className="text-4xl font-semibold">{title}</h1>
      <p className="text-muted">
        This screen is built in a later step.
        {user && ` You are signed in as ${user.phone} (${user.roles.join(', ')}).`}
      </p>
      {user && (
        <Button
          variant="ghost"
          className="self-start"
          onClick={() => {
            logout()
            navigate('/login')
          }}
        >
          Log out
        </Button>
      )}
    </main>
  )
}