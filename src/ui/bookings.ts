import { cancelBooking, getBookings, getItems } from '../api/client'
import type { Booking } from '../models/types'
import type { BookingStatus } from '../models/types'

function getStatusLabel(status: BookingStatus): string {
  return status === 'active' ? 'Действует' : 'Отменена'
}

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
  status.textContent = `Статус: ${getStatusLabel(booking.status)}`

  const createdAt = document.createElement('time')
  createdAt.dateTime = booking.createdAt
  createdAt.textContent = new Date(booking.createdAt).toLocaleString('ru-RU')

  element.append(title, name, quantity, status, createdAt)

  if (booking.comment !== '') {
    const comment = document.createElement('p')
    comment.textContent = `Комментарий: ${booking.comment}`
    element.append(comment)
  }

  if (booking.status === 'active') {
    const actions = document.createElement('p')
    const button = document.createElement('button')

    button.type = 'button'
    button.className = 'page-button'
    button.textContent = 'Отменить заявку'
    button.dataset.testid = 'cancel-booking'
    button.dataset.bookingId = booking.id
    button.setAttribute('aria-label', `Отменить заявку на «${title.textContent}»`)

    actions.append(button)
    element.append(actions)
  }

  return element
}

export function initBookingList(refreshData: () => Promise<boolean>) {
  const list = document.querySelector<HTMLOListElement>('#bookings-list')
  const status = document.querySelector<HTMLElement>('#bookings-status')
  const refreshButton = document.querySelector<HTMLButtonElement>('#bookings-refresh')

  if (!list || !status || !refreshButton) {
    throw new Error('Не найдены элементы списка заявок')
  }

  const listElement = list
  const statusElement = status
  const refreshElement = refreshButton

  let bookings: Booking[] = []
  let titles = new Map<string, string>()
  let loading = false
  let cancellingId: string | null = null

  function updateButtons() {
    const busy = loading || cancellingId !== null

    refreshElement.disabled = busy
    listElement.setAttribute('aria-busy', String(busy))

    const buttons = listElement.querySelectorAll<HTMLButtonElement>(
      '[data-testid="cancel-booking"]',
    )

    for (const button of buttons) {
      button.disabled = busy
      button.textContent =
        button.dataset.bookingId === cancellingId ? 'Отменяем…' : 'Отменить заявку'
    }
  }

  function renderBookings() {
    const elements = bookings.map((booking) => createBookingElement(booking, titles))

    listElement.replaceChildren(...elements)
    updateButtons()
  }

  async function loadBookings(): Promise<boolean> {
    if (loading) {
      return false
    }

    loading = true
    updateButtons()
    statusElement.textContent = 'Загружаем заявки…'

    try {
      const [receivedBookings, items] = await Promise.all([getBookings(), getItems()])

      bookings = receivedBookings
      titles = new Map(items.map((item) => [item.id, item.title]))

      renderBookings()

      statusElement.textContent =
        bookings.length === 0 ? 'Заявок пока нет.' : `Всего заявок: ${bookings.length}`

      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Не удалось загрузить заявки'

      const previousData = bookings.length > 0 ? ' Показаны последние полученные данные.' : ''

      statusElement.textContent = `${message}.${previousData} Нажмите «Обновить заявки», чтобы повторить.`

      return false
    } finally {
      loading = false
      updateButtons()
    }
  }

  async function refreshAll(): Promise<boolean> {
    try {
      return await refreshData()
    } catch {
      return false
    }
  }

  async function cancel(id: string) {
    if (loading || cancellingId !== null) {
      return
    }

    const booking = bookings.find((booking) => booking.id === id)

    if (!booking || booking.status !== 'active') {
      return
    }

    cancellingId = id
    updateButtons()
    statusElement.textContent = 'Отменяем заявку…'

    try {
      let cancelled: Booking

      try {
        cancelled = await cancelBooking(id)

        if (cancelled.id !== id || cancelled.status !== 'cancelled') {
          throw new Error('Сервер не подтвердил отмену')
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Ошибка запроса'

        statusElement.textContent = `Не удалось подтвердить отмену: ${message}. Обновите заявки и проверьте статус.`

        return
      }

      bookings = bookings.map((booking) => (booking.id === id ? cancelled : booking))

      renderBookings()

      if (await refreshAll()) {
        statusElement.textContent = 'Заявка отменена. Данные обновлены.'
      } else {
        statusElement.textContent =
          'Отмена сохранена, но обновить все данные не удалось. Нажмите «Обновить заявки», чтобы получить актуальный остаток.'
      }
    } finally {
      cancellingId = null
      updateButtons()
      refreshElement.focus()
    }
  }

  listElement.addEventListener('click', (event) => {
    if (!(event.target instanceof HTMLButtonElement)) {
      return
    }

    if (event.target.dataset.testid !== 'cancel-booking') {
      return
    }

    const id = event.target.dataset.bookingId

    if (id) {
      void cancel(id)
    }
  })

  refreshElement.addEventListener('click', async () => {
    if (loading || cancellingId !== null) {
      return
    }

    if (!(await refreshAll())) {
      statusElement.textContent =
        'Не удалось обновить все данные. Проверьте подключение и повторите обновление.'
    }
  })

  void loadBookings()

  return { refresh: loadBookings }
}
