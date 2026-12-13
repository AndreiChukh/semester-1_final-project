import { getItems } from '../api/client'
import { ItemCard } from '../components/item-card'
import type { ItemWithRemaining } from '../models/types'

export function initCatalog() {
  const catalog = document.querySelector<HTMLElement>('#catalog')
  const status = document.querySelector<HTMLElement>('#catalog-status')
  const retryButton = document.querySelector<HTMLButtonElement>('#catalog-retry')
  const search = document.querySelector<HTMLInputElement>('#catalog-search')
  const category = document.querySelector<HTMLSelectElement>('#catalog-category')
  const resetButton = document.querySelector<HTMLButtonElement>('#catalog-reset')
  const selectedMeeting = document.querySelector<HTMLElement>('#selected-meeting')

  if (
    !catalog ||
    !status ||
    !retryButton ||
    !search ||
    !category ||
    !resetButton ||
    !selectedMeeting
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

  let items: ItemWithRemaining[] = []
  let renderedCards: ItemCard[] = []
  let selectedId: string | null = null
  let loading = false

  function setFiltersDisabled(disabled: boolean) {
    searchElement.disabled = disabled
    categoryElement.disabled = disabled
    resetElement.disabled = disabled
  }

  function updateSelection() {
    const selectedItem = items.find((item) => item.id === selectedId)
    selectedElement.hidden = selectedItem !== undefined && !renderedCards.some((card) => card.itemId === selectedId)

    selectedElement.textContent = selectedItem
      ? `Выбранная встреча: ${selectedItem.title}. Свободных мест: ${selectedItem.remaining}.` : ''

    for (const card of renderedCards) {
      card.selected = card.itemId === selectedId
    }
  }

  function renderCatalog() {
    const query = searchElement.value.trim().toLowerCase()
    const selectedCategory = categoryElement.value

    const filteredItems = items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) &&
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

  async function loadCatalog() {
    if (loading) {
      return
    }

    loading = true
    retryElement.hidden = true
    setFiltersDisabled(true)
    catalogElement.setAttribute('aria-busy', 'true')
    statusElement.textContent = 'Загружаем встречи…'

    try {
      items = await getItems()
      renderCatalog()
      setFiltersDisabled(false)
    } catch (error) {
      statusElement.textContent =
        error instanceof Error ? error.message : 'Не удалось загрузить встречи'
      retryElement.hidden = false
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

    selectedId = selectedId === id ? null : id
    updateSelection()
  })

  searchElement.addEventListener('input', renderCatalog)
  categoryElement.addEventListener('change', renderCatalog)

  resetElement.addEventListener('click', () => {
    searchElement.value = ''
    categoryElement.value = ''
    renderCatalog()
  })

  retryElement.addEventListener('click', () => {
    void loadCatalog()
  })

  void loadCatalog()
}
