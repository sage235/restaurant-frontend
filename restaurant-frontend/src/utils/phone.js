// Same rule as the backend's @Pattern on phone fields.
const E164 = /^\+[1-9]\d{7,14}$/

// Lets people type 0788 123 456 and turns it into +250788123456.
export function normalizePhone(input) {
  const digits = input.replace(/[\s\-().]/g, '')
  if (digits.startsWith('+')) return digits
  if (digits.startsWith('00')) return `+${digits.slice(2)}`
  if (digits.startsWith('250')) return `+${digits}`
  if (digits.startsWith('0')) return `+250${digits.slice(1)}`
  return digits
}

export function isValidPhone(phone) {
  return E164.test(phone)
}

export function maskPhone(phone) {
  return `${phone.slice(0, 4)} ${phone.slice(4, 7)} ••• ${phone.slice(-3)}`
}