import type { BookingInput } from '../models/types'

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseBookingInput(value: unknown): BookingInput {
  if (!isRecord(value)) {
    throw new Error('Данные заявки должны быть объектом')
  }

  const allowedFields = ['itemId', 'name', 'email', 'quantity', 'comment']

  if (Object.keys(value).some((key) => !allowedFields.includes(key))) {
    throw new Error('В заявке есть неизвестные поля')
  }

  if (typeof value.itemId !== 'string' || value.itemId.trim() === '') {
    throw new Error('Не указана встреча')
  }

  if (!isValidName(value.name)) {
    throw new Error('Имя должно содержать от 2 до 60 символов')
  }

  if (!isValidEmail(value.email)) {
    throw new Error('Некорректный email')
  }

  if (!isValidQuantity(value.quantity)) {
    throw new Error('Количество должно быть целым числом от 1 до 5')
  }

  if (!isValidComment(value.comment)) {
    throw new Error('Комментарий должен быть строкой до 200 символов')
  }

  return {
    itemId: value.itemId,
    name: value.name.trim(),
    email: value.email.trim(),
    quantity: value.quantity,
    comment: value.comment ?? '',
  }
}
