export function isValidQuantity(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5
}

export function canBookQuantity(quantity: unknown, remaining: number): boolean {
  return isValidQuantity(quantity) && quantity <= remaining
}

export function isValidName(value: unknown): value is string {
  if (typeof value !== 'string') return false

  const name = value.trim()

  return name.length >= 2 && name.length <= 60
}

export function isValidEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false

  const email = value.trim()

  return email.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidComment(value: unknown): value is string | undefined {
  return value === undefined || (typeof value === 'string' && value.length <= 200)
}
