import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RESTAURANT } from '@/config/restaurant'

const WAYS = [
  { title: 'Dine in', text: 'Scan the code on your table. No waiting to order, no app to install.' },
  { title: 'Takeaway', text: 'Order ahead and collect it hot. Pay at the counter.' },
  { title: 'Delivery', text: 'Pay with MoMo, Airtel Money or Orange Money. Confirm with a code at your door.' },
]

function HeroImage() {
  const [failed, setFailed] = useState(false)
  const shape = 'aspect-[4/4.4] w-full rounded-[28px]'
  if (failed) return <div aria-hidden="true" className={`${shape} bg-slot`} />
  return <img src="/images/hero.jpg" alt="" onError={() => setFailed(true)} className={`${shape} object-cover`} />
}

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-10 md:grid-cols-[1.1fr_.9fr] md:gap-16 md:py-16">
        <div className="flex flex-col gap-6">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
            {RESTAURANT.address} · {RESTAURANT.hours}
          </p>
          <h1 className="text-5xl font-semibold leading-[1.05] md:text-6xl">
            Grilled over fire.
            <br />
            Served hot.
          </h1>
          <p className="max-w-md text-lg leading-relaxed">
            Scan the code at your table, order from your phone and follow your meal from the kitchen to you. Or take it
            away, or have it brought to your door.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/menu" className="inline-flex min-h-12 items-center rounded-full bg-paprika px-7 font-bold text-white transition-colors hover:bg-paprika-dark">
              Order now
            </Link>
            <a href="#find-us" className="inline-flex min-h-12 items-center rounded-full border-2 border-ink px-7 font-bold transition-colors hover:bg-ink/5">
              Find us
            </a>
          </div>
        </div>
        <HeroImage />
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-5 pb-12 md:grid-cols-3">
        {WAYS.map((way) => (
          <div key={way.title} className="rounded-2xl border border-line bg-card p-7">
            <h2 className="text-2xl font-semibold">{way.title}</h2>
            <p className="mt-2.5 leading-relaxed text-muted">{way.text}</p>
          </div>
        ))}
      </section>

      <section id="find-us" className="bg-espresso text-cream">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-2 px-5 py-8 text-sm md:flex-row">
          <span>{RESTAURANT.address}</span>
          <span>{RESTAURANT.hours}</span>
          {RESTAURANT.phone && <span>{RESTAURANT.phone}</span>}
        </div>
      </section>
    </main>
  )
}