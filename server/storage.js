import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { readSeedCatalog } from './catalog.js'

const dataDirectory = resolve(process.env.DATA_DIR ?? '.runtime')
const dataFile = join(dataDirectory, 'data.json')

let initialization = null

async function initializeData() {
  const data = {
    items: await readSeedCatalog(),
    bookings: [],
  }

  await writeData(data)
}

export async function readData() {
  let content

  try {
    content = await readFile(dataFile, 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error
    }

    if (initialization === null) {
      initialization = initializeData().finally(() => {
        initialization = null
      })
    }

    await initialization
    content = await readFile(dataFile, 'utf8')
  }

  const data = JSON.parse(content)

  if (
    typeof data !== 'object' ||
    data === null ||
    !Array.isArray(data.items) ||
    !Array.isArray(data.bookings)
  ) {
    throw new Error('Некорректная структура рабочего файла')
  }

  return data
}

export async function writeData(data) {
  const content = JSON.stringify(data, null, 2)
  const temporaryFile = `${dataFile}.tmp`

  await mkdir(dataDirectory, { recursive: true })
  await writeFile(temporaryFile, content, 'utf8')
  await rename(temporaryFile, dataFile)
}
