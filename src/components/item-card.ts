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

    const root = this.attachShadow({ mode: 'open' })

    root.innerHTML = `
      <style>
        :host {
          display: block;
          height: 100%;
        }

        article {
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: var(--space-3, 24px);
          border: 3px solid #ccc;
          border-radius: 8px;
          background: #fff;
          overflow-wrap: anywhere;
        }

        :host([selected]) article {
          border-color: var(--color-accent, #245c4b);
        }

        h3 {
          margin: var(--space-1, 8px) 0 var(--space-2, 16px);
          font-size: 20px;
        }

        p {
          margin: var(--space-1, 8px) 0;
        }

        button {
          margin-top: auto;
          padding: var(--space-1, 8px) var(--space-2, 16px);
          border: 0;
          border-radius: 4px;
          background: var(--color-accent, #245c4b);
          color: #fff;
          font: inherit;
          cursor: pointer;
        }

        button:focus-visible {
          outline: 3px solid var(--color-accent, #245c4b);
          outline-offset: 3px;
        }
      </style>

      <article>
        <p data-field="category"></p>
        <h3 data-field="title"></h3>
        <p data-field="description"></p>
        <p data-field="feature"></p>
        <p data-field="remaining"></p>
        <button type="button" aria-pressed="false" data-testid="select-item">
          Выбрать встречу
        </button>
      </article>
    `
  }

  get itemId(): string | null {
    return this.currentItem?.id ?? null
  }

  set item(value: ItemWithRemaining) {
    this.currentItem = value
    this.render()
  }

  set selected(value: boolean) {
    this.toggleAttribute('selected', value)

    const button = this.shadowRoot?.querySelector('button')

    if (button) {
      button.setAttribute('aria-pressed', String(value))
      button.textContent = value ? 'Выбрано' : 'Выбрать встречу'
    }
  }

  private handleSelect = () => {
    if (!this.currentItem) {
      return
    }

    this.dispatchEvent(
      new CustomEvent('item-select', {
        detail: { id: this.currentItem.id },
        bubbles: true,
        composed: true,
      }),
    )
  }

  connectedCallback() {
    this.shadowRoot?.querySelector('button')?.addEventListener('click', this.handleSelect)

    this.render()
  }

  disconnectedCallback() {
    this.shadowRoot?.querySelector('button')?.removeEventListener('click', this.handleSelect)
  }

  private render() {
    const root = this.shadowRoot
    const item = this.currentItem

    if (!root || !item) {
      return
    }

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

    const button = root.querySelector('button')

    button?.setAttribute('aria-label', `Выбрать встречу «${item.title}»`)
  }
}

customElements.define('item-card', ItemCard)
