import { readFile } from 'node:fs/promises'

const seedUrl = new URL('../data/items.seed.json', import.meta.url)

export async function readSeedCatalog() {
  const content = await readFile(seedUrl, 'utf8')
  const items = JSON.parse(content)

  if (!Array.isArray(items)) {
    throw new Error('Начальный каталог должен быть массивом')
  }

  return items
}
