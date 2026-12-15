export interface BookingDraft {
  itemId: string | null
  name: string
  email: string
  quantity: string
  comment: string
}

interface DraftReadResult {
  draft: BookingDraft | null
  error: string | null
}

const storageKey = 'music-lounge:draft:defense'

export function readDraft(): DraftReadResult {
  try {
    const saved = localStorage.getItem(storageKey)

    if (saved === null) {
      return { draft: null, error: null }
    }

    const data: unknown = JSON.parse(saved)

    if (
      typeof data !== 'object' ||
      data === null ||
      !('itemId' in data) ||
      !(data.itemId === null || (typeof data.itemId === 'string' && data.itemId.trim() !== '')) ||
      !('name' in data) ||
      typeof data.name !== 'string' ||
      !('email' in data) ||
      typeof data.email !== 'string' ||
      !('quantity' in data) ||
      typeof data.quantity !== 'string' ||
      !('comment' in data) ||
      typeof data.comment !== 'string'
    ) {
      throw new Error('Некорректный черновик')
    }

    return {
      draft: {
        itemId: data.itemId,
        name: data.name,
        email: data.email,
        quantity: data.quantity,
        comment: data.comment,
      },
      error: null,
    }
  } catch {
    return {
      draft: null,
      error:
        'Не удалось восстановить черновик: данные повреждены или хранилище недоступно. Форму можно заполнить заново.',
    }
  }
}

export function saveDraft(draft: BookingDraft): string | null {
  try {
    localStorage.setItem(storageKey, JSON.stringify(draft))
    return null
  } catch {
    return 'Не удалось сохранить черновик. Данные в форме остались, но после перезагрузки могут потеряться.'
  }
}

export function clearDraft(): string | null {
  try {
    localStorage.removeItem(storageKey)
    return null
  } catch {
    return 'Не удалось удалить сохранённый черновик. При перезагрузке он может восстановиться.'
  }
}
