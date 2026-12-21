import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p className="text-sm font-bold uppercase tracking-widest text-paprika">404</p>
      <h1 className="text-4xl font-semibold">Page not found</h1>
      <p className="text-muted">We couldn't find the page you were looking for.</p>
      <Link
        to="/"
        className="inline-flex min-h-12 items-center rounded-full bg-paprika px-7 font-bold text-white transition-colors hover:bg-paprika-dark"
      >
        Back to home
      </Link>
    </main>
  )
}
