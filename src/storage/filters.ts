export interface CatalogFilters {
  search: string
  category: string
}

interface FiltersReadResult {
  filters: CatalogFilters
  error: string | null
}

const storageKey = 'music-lounge:filters'

function defaultFilters(): CatalogFilters {
  return {
    search: '',
    category: '',
  }
}

export function readFilters(): FiltersReadResult {
  try {
    const saved = sessionStorage.getItem(storageKey)

    if (saved === null) {
      return {
        filters: defaultFilters(),
        error: null,
      }
    }

    const data: unknown = JSON.parse(saved)

    if (
      typeof data !== 'object' ||
      data === null ||
      !('search' in data) ||
      typeof data.search !== 'string' ||
      !('category' in data) ||
      typeof data.category !== 'string' ||
      !['', 'jazz', 'electronic', 'classical'].includes(data.category)
    ) {
      throw new Error('Некорректные сохранённые фильтры')
    }

    return {
      filters: {
        search: data.search,
        category: data.category,
      },
      error: null,
    }
  } catch {
    return {
      filters: defaultFilters(),
      error:
        'Не удалось восстановить фильтры: данные повреждены или хранилище недоступно. Использованы фильтры по умолчанию.',
    }
  }
}

export function writeFilters(filters: CatalogFilters): string | null {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(filters))
    return null
  } catch {
    return 'Не удалось сохранить фильтры. Они работают, но после обновления страницы могут не восстановиться.'
  }
}
