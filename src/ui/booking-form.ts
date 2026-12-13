import { ApiError, createBooking } from '../api/client'
import {
  canBookQuantity,
  isValidComment,
  isValidEmail,
  isValidName,
  isValidQuantity,
  parseBookingInput,
} from '../domain/validation'
import type { BookingInput, ItemWithRemaining } from '../models/types'

export function initBookingForm(refreshData: () => Promise<boolean>) {
  const form = document.querySelector<HTMLFormElement>('#booking-form')
  const fields = document.querySelector<HTMLFieldSetElement>('#booking-fields')
  const selected = document.querySelector<HTMLElement>('#booking-selected')
  const status = document.querySelector<HTMLElement>('#booking-form-status')
  const submit = document.querySelector<HTMLButtonElement>('#booking-submit')
  const refresh = document.querySelector<HTMLButtonElement>('#booking-refresh')

  if (!form || !fields || !selected || !status || !submit || !refresh) {
    throw new Error('Не найдены элементы формы бронирования')
  }

  const formElement = form
  const fieldsElement = fields
  const selectedElement = selected
  const statusElement = status
  const submitElement = submit
  const refreshElement = refresh

  let selectedItem: ItemWithRemaining | null = null
  let submitting = false
  let needsReview = false
  let refreshing = false

  function updateSubmitButton() {
    submitElement.disabled = submitting || refreshing || needsReview || selectedItem === null

    submitElement.textContent = submitting ? 'Отправляем…' : 'Забронировать'
  }

  function setItem(item: ItemWithRemaining | null) {
    selectedItem = item

    selectedElement.textContent = item
      ? `${item.title}. Тема прослушивания: ${item.feature}. Свободных мест: ${item.remaining} из ${item.capacity}.`
      : ''

    updateSubmitButton()
  }

  function setFieldError(field: string, message: string) {
    const error = formElement.querySelector<HTMLElement>(`[data-error-for="${field}"]`)
    const input = formElement.elements.namedItem(field)

    if (error) {
      error.textContent = message
    }

    if (input instanceof HTMLElement) {
      if (message) {
        input.setAttribute('aria-invalid', 'true')
      } else {
        input.removeAttribute('aria-invalid')
      }
    }
  }

  function clearErrors() {
    for (const field of ['name', 'email', 'quantity', 'comment']) {
      setFieldError(field, '')
    }
  }

  function readInput(): BookingInput | null {
    clearErrors()

    if (!selectedItem) {
      statusElement.textContent = 'Выберите встречу в каталоге.'
      return null
    }

    const data = new FormData(formElement)
    const rawQuantity = data.get('quantity')

    const quantity =
      typeof rawQuantity === 'string' && rawQuantity.trim() !== ''
        ? Number(rawQuantity)
        : Number.NaN

    const raw = {
      itemId: selectedItem.id,
      name: data.get('name'),
      email: data.get('email'),
      quantity,
      comment: data.get('comment'),
    }

    const errors = {
      name: isValidName(raw.name) ? '' : 'Введите имя длиной от 2 до 60 символов.',
      email: isValidEmail(raw.email)
        ? ''
        : 'Введите корректный email длиной не более 120 символов.',
      quantity: isValidQuantity(raw.quantity) ? '' : 'Введите целое число от 1 до 5.',
      comment: isValidComment(raw.comment)
        ? ''
        : 'Комментарий должен содержать не более 200 символов.',
    }

    for (const [field, message] of Object.entries(errors)) {
      setFieldError(field, message)
    }

    if (Object.values(errors).some((message) => message !== '')) {
      statusElement.textContent = 'Исправьте ошибки в форме.'
      formElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return null
    }

    if (!canBookQuantity(quantity, selectedItem.remaining)) {
      setFieldError('quantity', `Недостаточно мест. Сейчас доступно: ${selectedItem.remaining}.`)
      statusElement.textContent = 'Измените количество мест.'
      formElement.querySelector<HTMLElement>('[name="quantity"]')?.focus()
      return null
    }

    return parseBookingInput(raw)
  }

  async function refreshAll(): Promise<boolean> {
    try {
      return await refreshData()
    } catch {
      return false
    }
  }

  async function submitBooking() {
    if (submitting || refreshing || needsReview) {
      return
    }

    const input = readInput()

    if (!input) {
      return
    }

    submitting = true
    fieldsElement.disabled = true
    refreshElement.hidden = true
    formElement.setAttribute('aria-busy', 'true')
    statusElement.textContent = 'Сохраняем заявку…'
    updateSubmitButton()

    try {
      try {
        await createBooking(input)
      } catch (error) {
        const knownRejection =
          error instanceof ApiError &&
          [
            'VALIDATION_ERROR',
            'CAPACITY_EXCEEDED',
            'NOT_FOUND',
            'INVALID_JSON',
            'UNSUPPORTED_MEDIA_TYPE',
            'STORAGE_ERROR',
          ].includes(error.code)

        if (knownRejection) {
          statusElement.textContent = error.message

          if (error.code === 'CAPACITY_EXCEEDED' || error.code === 'NOT_FOUND') {
            await refreshAll()
          }
        } else {
          needsReview = true
          refreshElement.hidden = false
          statusElement.textContent =
            'Результат отправки неизвестен. Обновите данные и проверьте список заявок перед повторной отправкой. Ввод сохранён.'
        }

        return
      }

      formElement.reset()
      clearErrors()

      const refreshed = await refreshAll()

      if (refreshed) {
        statusElement.textContent = 'Заявка сохранена.'
      } else {
        needsReview = true
        refreshElement.hidden = false
        statusElement.textContent =
          'Заявка сохранена, но обновить данные не удалось. Нажмите «Обновить данные». Повторно отправлять заявку не нужно.'
      }
    } finally {
      submitting = false
      fieldsElement.disabled = false
      formElement.setAttribute('aria-busy', 'false')
      updateSubmitButton()
    }
  }

  formElement.addEventListener('submit', (event) => {
    event.preventDefault()
    void submitBooking()
  })

  refreshElement.addEventListener('click', async () => {
    if (submitting || refreshing) {
      return
    }

    refreshing = true
    refreshElement.disabled = true
    statusElement.textContent = 'Обновляем данные…'
    updateSubmitButton()

    try {
      if (await refreshAll()) {
        needsReview = false
        refreshElement.hidden = true
        statusElement.textContent =
          'Данные обновлены. Проверьте список заявок перед новой отправкой.'
      } else {
        statusElement.textContent =
          'Не удалось обновить данные. Проверьте подключение и повторите обновление.'
      }
    } finally {
      refreshing = false
      refreshElement.disabled = false
      updateSubmitButton()
    }
  })

  updateSubmitButton()

  return { setItem }
}
