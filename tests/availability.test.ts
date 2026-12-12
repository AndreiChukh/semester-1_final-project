import { describe, expect, it } from 'vitest'
import { calculateRemaining } from '../src/domain/availability'
import type { Booking, Item } from '../src/models/types'

const item: Item = {
  id: 'item-a',
  title: 'Знакомство со свингом',
  category: 'jazz',
  description: 'Встреча для знакомства с джазовым ритмом.',
  feature: 'Ритм и свинг',
  capacity: 5,
}

function createBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'booking-1',
    itemId: 'item-a',
    name: 'Тестовый участник',
    email: 'test@example.com',
    quantity: 1,
    comment: '',
    status: 'active',
    createdAt: '2026-12-12T12:00:00.000Z',
    ...overrides,
  }
}

describe('calculateRemaining', () => {
  it('возвращает полную ёмкость, если заявок нет', () => {
    expect(calculateRemaining(item, [])).toBe(5)
  })

  it('суммирует количество мест в активных заявках', () => {
    const bookings = [
      createBooking({ id: 'booking-1', quantity: 2 }),
      createBooking({ id: 'booking-2', quantity: 1 }),
    ]

    expect(calculateRemaining(item, bookings)).toBe(2)
  })

  it('не учитывает заявки другой встречи', () => {
    const bookings = [
      createBooking({ quantity: 2 }),
      createBooking({
        id: 'booking-2',
        itemId: 'item-b',
        quantity: 4,
      }),
    ]

    expect(calculateRemaining(item, bookings)).toBe(3)
  })

  it('не учитывает отменённые заявки', () => {
    const bookings = [
      createBooking({ quantity: 2 }),
      createBooking({
        id: 'booking-2',
        quantity: 3,
        status: 'cancelled',
      }),
    ]

    expect(calculateRemaining(item, bookings)).toBe(3)
  })

  it('не изменяет предложение и исходные заявки', () => {
    const bookings = [createBooking({ quantity: 2 })]
    const originalItem = structuredClone(item)
    const originalBookings = structuredClone(bookings)

    calculateRemaining(item, bookings)

    expect(item).toEqual(originalItem)
    expect(bookings).toEqual(originalBookings)
  })
})
