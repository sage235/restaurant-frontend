import { Link } from 'react-router-dom'

export default function AuthShell({ title, subtitle, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 block text-center font-display text-2xl font-bold text-paprika">
          SmartRestaurant
        </Link>
        <div className="rounded-3xl border border-line bg-card p-8 shadow-sm">
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-6 flex flex-col gap-5">{children}</div>
        </div>
      </div>
    </main>
  )
}