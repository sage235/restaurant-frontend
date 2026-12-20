// en-CA formats as yyyy-mm-dd, which is what the analytics endpoints expect.
const kigali = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Kigali' })

export const kigaliToday = () => kigali.format(new Date())

export function shiftDate(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

export const RANGES = {
  today: { label: 'Today', days: 0 },
  week: { label: 'Last 7 days', days: 6 },
  month: { label: 'Last 30 days', days: 29 },
}

export function rangeDates(key) {
  const to = kigaliToday()
  return { from: shiftDate(to, -RANGES[key].days), to }
}