import { createServer } from 'node:http'
import { calculateRemaining } from '../src/domain/availability.ts'
import { readData } from './storage.js'

const port = Number(process.env.PORT ?? 3000)

function sendJson(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
  })

  response.end(JSON.stringify(data))
}

function sendError(response, status, code, message) {
  sendJson(response, status, {
    error: { code, message },
  })
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost')
    const path = url.pathname
    const itemMatch = path.match(/^\/api\/items\/([^/]+)$/)

    const knownRoute = path === '/api/items' || path === '/api/bookings' || itemMatch !== null

    if (!knownRoute) {
      sendError(response, 404, 'NOT_FOUND', 'Маршрут не найден')
      return
    }

    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET')
      sendError(response, 405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается')
      return
    }

    let itemId

    if (itemMatch) {
      try {
        itemId = decodeURIComponent(itemMatch[1])
      } catch {
        sendError(response, 404, 'NOT_FOUND', 'Встреча не найдена')
        return
      }
    }

    const data = await readData()

    const items = data.items.map((item) => ({
      ...item,
      remaining: calculateRemaining(item, data.bookings),
    }))

    if (path === '/api/items') {
      sendJson(response, 200, items)
      return
    }

    if (itemMatch) {
      const item = items.find((item) => item.id === itemId)

      if (!item) {
        sendError(response, 404, 'NOT_FOUND', 'Встреча не найдена')
        return
      }

      sendJson(response, 200, item)
      return
    }

    const bookings = [...data.bookings].sort(
      (first, second) =>
        second.createdAt.localeCompare(first.createdAt) || first.id.localeCompare(second.id),
    )

    sendJson(response, 200, bookings)
  } catch (error) {
    console.error(error)
    sendError(response, 500, 'STORAGE_ERROR', 'Не удалось прочитать данные')
  }
})

server.listen(port, () => {
  console.log(`Сервер запущен: http://localhost:${port}`)
})
