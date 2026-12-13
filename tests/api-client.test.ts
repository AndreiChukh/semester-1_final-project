import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, getItems } from '../src/api/client'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('клиент API', () => {
  it('возвращает каталог из успешного ответа', async () => {
    const items = [
      {
        id: 'item-a',
        title: 'Знакомство со свингом',
        category: 'jazz',
        description: 'Слушаем джаз и обсуждаем особенности ритма.',
        feature: 'Ритм и свинг',
        capacity: 5,
        remaining: 3,
      },
    ]

    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(items), { status: 200 }))

    vi.stubGlobal('fetch', fetchMock)

    await expect(getItems()).resolves.toEqual(items)
    expect(fetchMock).toHaveBeenCalledWith('/api/items', undefined)
  })

  it('сохраняет код и сообщение HTTP-ошибки', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'STORAGE_ERROR',
              message: 'Не удалось прочитать данные',
            },
          }),
          { status: 500 },
        ),
      ),
    )

    await expect(getItems()).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      code: 'STORAGE_ERROR',
      message: 'Не удалось прочитать данные',
    })
  })

  it('передаёт сетевую ошибку вызывающему коду', async () => {
    const error = new TypeError('Failed to fetch')

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error))

    await expect(getItems()).rejects.toBe(error)
  })

  it('отклоняет ответ с неправильной структурой', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify([{ id: 'item-a' }]), { status: 200 })),
    )

    await expect(getItems()).rejects.toThrow('Сервер вернул некорректный каталог')
  })

  it('отклоняет ответ с некорректным JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('не JSON', { status: 200 })))

    await expect(getItems()).rejects.toBeInstanceOf(ApiError)
  })

  it('отклоняет массив вместо строки категории', async () => {
    const items = [
      {
        id: 'item-a',
        title: 'Знакомство со свингом',
        category: ['jazz'],
        description: 'Слушаем джаз и обсуждаем особенности ритма.',
        feature: 'Ритм и свинг',
        capacity: 5,
        remaining: 3,
      },
    ]

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify(items), { status: 200 })),
    )

    await expect(getItems()).rejects.toThrow('Сервер вернул некорректный каталог')
  })
})
