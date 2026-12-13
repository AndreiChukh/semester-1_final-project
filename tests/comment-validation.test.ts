import { describe, expect, it } from 'vitest'
import { isValidComment } from '../src/domain/validation'

describe('isValidComment', () => {
  it('разрешает отсутствие комментария', () => {
    expect(isValidComment(undefined)).toBe(true)
  })

  it('принимает пустую строку', () => {
    expect(isValidComment('')).toBe(true)
  })

  it('принимает обычный комментарий', () => {
    expect(isValidComment('Приду с другом')).toBe(true)
  })

  it('принимает ровно 200 символов', () => {
    expect(isValidComment('а'.repeat(200))).toBe(true)
  })

  it('отклоняет больше 200 символов', () => {
    expect(isValidComment('а'.repeat(201))).toBe(false)
  })

  it('учитывает пробелы в длине комментария', () => {
    expect(isValidComment(` ${'а'.repeat(199)} `)).toBe(false)
  })

  it('принимает разметку как содержимое строки', () => {
    expect(isValidComment('<b>пример</b>')).toBe(true)
  })

  it('отклоняет неверные типы', () => {
    expect(isValidComment(123)).toBe(false)
    expect(isValidComment(null)).toBe(false)
    expect(isValidComment({})).toBe(false)
  })
})
