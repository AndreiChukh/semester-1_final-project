import { readSeedCatalog } from './catalog.js'
import { writeData } from './storage.js'

const items = await readSeedCatalog()

await writeData({
  items,
  bookings: [],
})

console.log('Начальный каталог восстановлен, заявки очищены')
