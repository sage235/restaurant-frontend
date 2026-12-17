import { useToastStore } from '@/store/toast.store'

export default function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts)

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto max-w-md rounded-xl px-5 py-3 text-sm font-bold shadow-lg ${
            t.type === 'error' ? 'bg-paprika text-white' : 'bg-espresso text-cream'
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  )
}