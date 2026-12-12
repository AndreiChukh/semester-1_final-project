export type Category = 'jazz' | 'electronic' | 'classical'

export type BookingStatus = 'active' | 'cancelled'

export interface Item {
  id: string
  title: string
  category: Category
  description: string
  feature: string
  capacity: number
}

export interface ItemWithRemaining extends Item {
  remaining: number
}

export interface Booking {
  id: string
  itemId: string
  name: string
  email: string
  quantity: number
  comment: string
  status: BookingStatus
  createdAt: string
}

export type BookingInput = Pick<Booking, 'itemId' | 'name' | 'email' | 'quantity' | 'comment'>
