import type { ItemWithRemaining } from '../models/types'

const categoryNames = {
  jazz: 'Джаз',
  electronic: 'Электронная музыка',
  classical: 'Классическая музыка',
}

export class ItemCard extends HTMLElement {
  private currentItem: ItemWithRemaining | null = null

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  set item(value: ItemWithRemaining) {
    this.currentItem = value
    this.render()
  }

  connectedCallback() {
    this.render()
  }

  private render() {
    const root = this.shadowRoot
    const item = this.currentItem

    if (!root || !item) {
      return
    }

    root.innerHTML = `
      <style>
        :host {
          display: block;
          height: 100%;
        }

        article {
          box-sizing: border-box;
          height: 100%;
          padding: 24px;
          border: 1px solid #ccc;
          border-radius: 8px;
          background: #fff;
          overflow-wrap: anywhere;
        }

        h3 {
          margin: 8px 0 16px;
          font-size: 20px;
        }

        p {
          margin: 8px 0;
        }
      </style>

      <article>
        <p data-field="category"></p>
        <h3 data-field="title"></h3>
        <p data-field="description"></p>
        <p data-field="feature"></p>
        <p data-field="remaining"></p>
      </article>
    `

    const fields = {
      category: categoryNames[item.category],
      title: item.title,
      description: item.description,
      feature: `Тема прослушивания: ${item.feature}`,
      remaining: `Свободных мест: ${item.remaining} из ${item.capacity}`,
    }

    for (const [name, text] of Object.entries(fields)) {
      const element = root.querySelector(`[data-field="${name}"]`)

      if (element) {
        element.textContent = text
      }
    }
  }
}

customElements.define('item-card', ItemCard)
