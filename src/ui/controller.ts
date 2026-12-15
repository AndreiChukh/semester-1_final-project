import { getItems } from '../api/client'
import { ItemCard } from '../components/item-card'
import type { ItemWithRemaining } from '../models/types'
import { readFilters, writeFilters } from '../storage/filters'

export function initCatalog(
  onSelectionChange: (item: ItemWithRemaining | null) => void,
  onCatalogLoaded: () => void,
) {
  const catalog = document.querySelector<HTMLElement>('#catalog')
  const status = document.querySelector<HTMLElement>('#catalog-status')
  const retryButton = document.querySelector<HTMLButtonElement>('#catalog-retry')
  const search = document.querySelector<HTMLInputElement>('#catalog-search')
  const category = document.querySelector<HTMLSelectElement>('#catalog-category')
  const resetButton = document.querySelector<HTMLButtonElement>('#catalog-reset')
  const selectedMeeting = document.querySelector<HTMLElement>('#selected-meeting')
  const storageStatus = document.querySelector<HTMLElement>('#filters-storage-status')

  if (
    !catalog ||
    !status ||
    !retryButton ||
    !search ||
    !category ||
    !resetButton ||
    !selectedMeeting ||
    !storageStatus
  ) {
    throw new Error('Не найдены элементы каталога')
  }

  const catalogElement = catalog
  const statusElement = status
  const retryElement = retryButton
  const searchElement = search
  const categoryElement = category
  const resetElement = resetButton
  const selectedElement = selectedMeeting
  const storageStatusElement = storageStatus

  let items: ItemWithRemaining[] = []
  let renderedCards: ItemCard[] = []
  let selectedId: string | null = null
  let loading = false

  const savedFilters = readFilters()

  searchElement.value = savedFilters.filters.search
  categoryElement.value = savedFilters.filters.category
  storageStatusElement.textContent = savedFilters.error ?? ''

  function saveFilters() {
    const error = writeFilters({
      search: searchElement.value,
      category: categoryElement.value,
    })

    storageStatusElement.textContent = error ?? ''
  }

  function setFiltersDisabled(disabled: boolean) {
    searchElement.disabled = disabled
    categoryElement.disabled = disabled
    resetElement.disabled = disabled
  }

  function updateSelection() {
    const selectedItem = items.find((item) => item.id === selectedId)

    selectedElement.hidden =
      selectedItem !== undefined && !renderedCards.some((card) => card.itemId === selectedId)

    selectedElement.textContent = selectedItem
      ? `Выбранная встреча: ${selectedItem.title}. Свободных мест: ${selectedItem.remaining}.`
      : ''

    for (const card of renderedCards) {
      card.selected = card.itemId === selectedId
    }

    onSelectionChange(selectedItem ?? null)
  }

  function selectItem(id: string | null): boolean {
    const exists = id === null || items.some((item) => item.id === id)

    selectedId = exists ? id : null
    updateSelection()

    return exists
  }

  function renderCatalog() {
    const query = searchElement.value.trim().toLowerCase()
    const selectedCategory = categoryElement.value

    const filteredItems = items.filter(
      (item) =>
        (item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query)) &&
        (selectedCategory === '' || item.category === selectedCategory),
    )

    renderedCards = filteredItems.map((item) => {
      const card = new ItemCard()
      card.item = item
      card.dataset.testid = 'item-card'
      return card
    })

    catalogElement.replaceChildren(...renderedCards)
    updateSelection()

    if (items.length === 0) {
      statusElement.textContent = 'Встреч пока нет.'
    } else if (filteredItems.length === 0) {
      statusElement.textContent = `Найдено: 0 из ${items.length}. Измените поиск или сбросьте фильтры.`
    } else {
      statusElement.textContent = `Найдено: ${filteredItems.length} из ${items.length}`
    }
  }

  async function loadCatalog(): Promise<boolean> {
    if (loading) {
      return false
    }

    loading = true
    retryElement.hidden = true
    setFiltersDisabled(true)
    catalogElement.setAttribute('aria-busy', 'true')
    statusElement.textContent = 'Загружаем встречи…'

    try {
      items = await getItems()

      if (selectedId !== null && !items.some((item) => item.id === selectedId)) {
        selectedId = null
      }

      renderCatalog()
      onCatalogLoaded()
      setFiltersDisabled(false)
      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Не удалось загрузить встречи'

      statusElement.textContent =
        items.length > 0 ? `${message}. Показаны последние полученные данные.` : message

      retryElement.hidden = false
      return false
    } finally {
      loading = false
      catalogElement.setAttribute('aria-busy', 'false')
    }
  }

  catalogElement.addEventListener('item-select', (event) => {
    if (!(event instanceof CustomEvent)) {
      return
    }

    const detail: unknown = event.detail

    if (
      typeof detail !== 'object' ||
      detail === null ||
      !('id' in detail) ||
      typeof detail.id !== 'string'
    ) {
      return
    }

    const id = detail.id

    if (!items.some((item) => item.id === id)) {
      return
    }

    selectItem(selectedId === id ? null : id)
  })

  searchElement.addEventListener('input', () => {
    saveFilters()
    renderCatalog()
  })

  categoryElement.addEventListener('change', () => {
    saveFilters()
    renderCatalog()
  })

  resetElement.addEventListener('click', () => {
    searchElement.value = ''
    categoryElement.value = ''
    saveFilters()
    renderCatalog()
  })

  retryElement.addEventListener('click', () => {
    void loadCatalog()
  })

  void loadCatalog()

  return { refresh: loadCatalog, selectItem }
}
