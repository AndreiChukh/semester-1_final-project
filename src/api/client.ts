import type { Booking, BookingInput, ItemWithRemaining } from '../models/types'

export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isItem(value: unknown): value is ItemWithRemaining {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.category === 'string' &&
    ['jazz', 'electronic', 'classical'].includes(value.category) &&
    typeof value.description === 'string' &&
    typeof value.feature === 'string' &&
    typeof value.capacity === 'number' &&
    Number.isInteger(value.capacity) &&
    typeof value.remaining === 'number' &&
    Number.isInteger(value.remaining)
  )
}

function isBooking(value: unknown): value is Booking {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.id === 'string' &&
    typeof value.itemId === 'string' &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    typeof value.comment === 'string' &&
    (value.status === 'active' || value.status === 'cancelled') &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt))
  )
}

async function requestJson(path: string, options?: RequestInit): Promise<unknown> {
  const response = await fetch(path, options)

  let data: unknown

  try {
    data = await response.json()
  } catch {
    throw new ApiError(response.status, 'INVALID_RESPONSE', 'Сервер вернул некорректный JSON')
  }

  if (!response.ok) {
    if (
      isRecord(data) &&
      isRecord(data.error) &&
      typeof data.error.code === 'string' &&
      typeof data.error.message === 'string'
    ) {
      throw new ApiError(response.status, data.error.code, data.error.message)
    }

    throw new ApiError(response.status, 'HTTP_ERROR', 'Не удалось выполнить запрос')
  }

  return data
}

export async function getItems(): Promise<ItemWithRemaining[]> {
  const data = await requestJson('/api/items')

  if (!Array.isArray(data) || !data.every(isItem)) {
    throw new Error('Сервер вернул некорректный каталог')
  }

  return data
}

export async function getItem(id: string): Promise<ItemWithRemaining> {
  const data = await requestJson(`/api/items/${encodeURIComponent(id)}`)

  if (!isItem(data)) {
    throw new Error('Сервер вернул некорректную встречу')
  }

  return data
}

export async function getBookings(): Promise<Booking[]> {
  const data = await requestJson('/api/bookings')

  if (!Array.isArray(data) || !data.every(isBooking)) {
    throw new Error('Сервер вернул некорректный список заявок')
  }

  return data
}

export async function createBooking(input: BookingInput): Promise<Booking> {
  const data = await requestJson('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!isBooking(data)) {
    throw new Error('Сервер вернул некорректную заявку')
  }

  return data
}

export async function cancelBooking(id: string): Promise<Booking> {
  const data = await requestJson(`/api/bookings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'cancelled' }),
  })

  if (!isBooking(data)) {
    throw new Error('Сервер вернул некорректную заявку')
  }

  return data
}
