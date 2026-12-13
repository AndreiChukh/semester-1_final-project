import { getBookings, getItems } from '../api/client'
import type { Booking } from '../models/types'

function createBookingElement(booking: Booking, titles: Map<string, string>): HTMLLIElement {
  const element = document.createElement('li')
  element.className = 'booking-record'
  element.dataset.testid = 'booking-record'
  element.dataset.bookingId = booking.id

  const title = document.createElement('h3')
  title.textContent = titles.get(booking.itemId) ?? 'Встреча недоступна'

  const name = document.createElement('p')
  name.textContent = `Имя: ${booking.name}`

  const quantity = document.createElement('p')
  quantity.textContent = `Количество мест: ${booking.quantity}`

  const status = document.createElement('p')
  status.dataset.testid = 'booking-status'
  status.textContent = booking.status === 'active' ? 'Статус: активна' : 'Статус: отменена'

  const createdAt = document.createElement('time')
  createdAt.dateTime = booking.createdAt
  createdAt.textContent = new Date(booking.createdAt).toLocaleString('ru-RU')

  element.append(title, name, quantity, status, createdAt)

  if (booking.comment !== '') {
    const comment = document.createElement('p')
    comment.textContent = `Комментарий: ${booking.comment}`
    element.append(comment)
  }

  return element
}

export function initBookingList() {
  const list = document.querySelector<HTMLOListElement>('#bookings-list')
  const status = document.querySelector<HTMLElement>('#bookings-status')
  const refreshButton = document.querySelector<HTMLButtonElement>('#bookings-refresh')

  if (!list || !status || !refreshButton) {
    throw new Error('Не найдены элементы списка заявок')
  }

  const listElement = list
  const statusElement = status
  const refreshElement = refreshButton

  let loading = false

  async function loadBookings(): Promise<boolean> {
    if (loading) {
      return false
    }

    loading = true
    refreshElement.disabled = true
    listElement.setAttribute('aria-busy', 'true')
    statusElement.textContent = 'Загружаем заявки…'

    try {
      const [bookings, items] = await Promise.all([getBookings(), getItems()])
      const titles = new Map(items.map((item) => [item.id, item.title]))

      const elements = bookings.map((booking) => createBookingElement(booking, titles))

      listElement.replaceChildren(...elements)

      statusElement.textContent =
        bookings.length === 0 ? 'Заявок пока нет.' : `Всего заявок: ${bookings.length}`

      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Не удалось загрузить заявки'

      const previousData =
        listElement.childElementCount > 0 ? ' Показаны последние полученные данные.' : ''

      statusElement.textContent = `${message}.${previousData} Нажмите «Обновить заявки», чтобы повторить.`

      return false
    } finally {
      loading = false
      refreshElement.disabled = false
      listElement.setAttribute('aria-busy', 'false')
    }
  }

  refreshElement.addEventListener('click', () => {
    void loadBookings()
  })

  void loadBookings()

  return { refresh: loadBookings }
}
