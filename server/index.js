import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { calculateRemaining } from '../src/domain/availability.ts'
import { canBookQuantity, parseBookingInput } from '../src/domain/validation.ts'
import { readData, writeData } from './storage.js'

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

async function createBooking(request, response) {
  const contentType = request.headers['content-type'] ?? ''

  if (contentType.split(';')[0].trim().toLowerCase() !== 'application/json') {
    sendError(response, 415, 'UNSUPPORTED_MEDIA_TYPE', 'Требуется Content-Type: application/json')
    return
  }

  request.setEncoding('utf8')

  let body = ''

  for await (const chunk of request) {
    body += chunk
  }

  let parsed

  try {
    parsed = JSON.parse(body)
  } catch {
    sendError(response, 400, 'INVALID_JSON', 'Некорректный JSON')
    return
  }

  let input

  try {
    input = parseBookingInput(parsed)
  } catch (error) {
    sendError(response, 400, 'VALIDATION_ERROR', error.message)
    return
  }

  const data = await readData()
  const item = data.items.find((item) => item.id === input.itemId)

  if (!item) {
    sendError(response, 404, 'NOT_FOUND', 'Встреча не найдена')
    return
  }

  const remaining = calculateRemaining(item, data.bookings)

  if (!canBookQuantity(input.quantity, remaining)) {
    sendError(response, 409, 'CAPACITY_EXCEEDED', 'Недостаточно свободных мест')
    return
  }

  const booking = {
    ...input,
    id: randomUUID(),
    status: 'active',
    createdAt: new Date().toISOString(),
  }

  await writeData({
    ...data,
    bookings: [...data.bookings, booking],
  })

  sendJson(response, 201, booking)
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

    const allowedMethods = path === '/api/bookings' ? ['GET', 'POST'] : ['GET']

    if (!allowedMethods.includes(request.method)) {
      response.setHeader('Allow', allowedMethods.join(', '))
      sendError(response, 405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается')
      return
    }

    if (request.method === 'POST') {
      await createBooking(request, response)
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
    sendError(response, 500, 'STORAGE_ERROR', 'Не удалось прочитать или сохранить данные')
  }
})

server.listen(port, () => {
  console.log(`Сервер запущен: http://localhost:${port}`)
})
