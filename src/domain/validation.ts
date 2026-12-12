export function isValidQuantity(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5
}

export function canBookQuantity(quantity: unknown, remaining: number): boolean {
  return isValidQuantity(quantity) && quantity <= remaining
}
