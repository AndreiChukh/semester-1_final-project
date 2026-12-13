import { getItems } from '../api/client'
import { ItemCard } from '../components/item-card'

export function initCatalog() {
  const catalog = document.querySelector<HTMLElement>('#catalog')
  const status = document.querySelector<HTMLElement>('#catalog-status')
  const retryButton = document.querySelector<HTMLButtonElement>('#catalog-retry')

  if (!catalog || !status || !retryButton) {
    throw new Error('Не найдены элементы каталога')
  }

  const catalogElement = catalog
  const statusElement = status
  const retryElement = retryButton

  async function loadCatalog() {
    retryElement.hidden = true
    catalogElement.setAttribute('aria-busy', 'true')
    statusElement.textContent = 'Загружаем встречи…'

    try {
      const items = await getItems()

      const cards = items.map((item) => {
        const card = new ItemCard()
        card.item = item
        card.dataset.testid = 'item-card'
        return card
      })

      catalogElement.replaceChildren(...cards)
      statusElement.textContent =
        items.length === 0 ? 'Встреч пока нет.' : `Встреч: ${items.length}`
    } catch (error) {
      statusElement.textContent =
        error instanceof Error ? error.message : 'Не удалось загрузить встречи'
      retryElement.hidden = false
    } finally {
      catalogElement.setAttribute('aria-busy', 'false')
    }
  }

  retryElement.addEventListener('click', () => {
    void loadCatalog()
  })

  void loadCatalog()
}
