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

  if (!catalog || !status || !retryButton || !search || !category || !resetButton) {
    throw new Error('Не найдены элементы каталога')
  }

  const catalogElement = catalog
  const statusElement = status
  const retryElement = retryButton
  const searchElement = search
  const categoryElement = category
  const resetElement = resetButton

  let items: ItemWithRemaining[] = []
  let loading = false

  function setFiltersDisabled(disabled: boolean) {
    searchElement.disabled = disabled
    categoryElement.disabled = disabled
    resetElement.disabled = disabled
  }

  function renderCatalog() {
    const query = searchElement.value.trim().toLowerCase()
    const selectedCategory = categoryElement.value

    const filteredItems = items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) &&
        (selectedCategory === '' || item.category === selectedCategory),
    )

    const cards = filteredItems.map((item) => {
      const card = new ItemCard()
      card.item = item
      card.dataset.testid = 'item-card'
      return card
    })

    catalogElement.replaceChildren(...cards)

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
