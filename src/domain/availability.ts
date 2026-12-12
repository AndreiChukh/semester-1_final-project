import type { Booking, Item } from '../models/types'

export function calculateRemaining(
  item: Item,
  bookings: readonly Booking[],
): number {
  const reserved = bookings
    .filter(
      (booking) =>
        booking.itemId === item.id && booking.status === 'active',
    )
    .reduce((total, booking) => total + booking.quantity, 0)

  return item.capacity - reserved
}
