const number = new Intl.NumberFormat('en-US')
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Africa/Kigali' })

export const formatPrice = (amount) => `${number.format(amount)} RWF`
export const formatDate = (iso) => dateFormat.format(new Date(iso))