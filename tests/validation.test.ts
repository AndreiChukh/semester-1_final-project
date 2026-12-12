import { describe, expect, it } from 'vitest'
import { canBookQuantity, isValidQuantity } from '../src/domain/validation'

describe('isValidQuantity', () => {
  it('принимает минимальное количество', () => {
    expect(isValidQuantity(1)).toBe(true)
  })

  it('принимает максимальное количество', () => {
    expect(isValidQuantity(5)).toBe(true)
  })

  it('отклоняет ноль', () => {
    expect(isValidQuantity(0)).toBe(false)
  })

  it('отклоняет дробное количество', () => {
    expect(isValidQuantity(2.5)).toBe(false)
  })

  it('отклоняет количество больше пяти', () => {
    expect(isValidQuantity(6)).toBe(false)
  })

  it('отклоняет число в виде строки', () => {
    expect(isValidQuantity('2')).toBe(false)
  })

  it('отклоняет пустую строку', () => {
    expect(isValidQuantity('')).toBe(false)
  })

  it('отклоняет null', () => {
    expect(isValidQuantity(null)).toBe(false)
  })
})

describe('canBookQuantity', () => {
  it('разрешает количество меньше остатка', () => {
    expect(canBookQuantity(2, 5)).toBe(true)
  })

  it('разрешает забронировать точный остаток', () => {
    expect(canBookQuantity(3, 3)).toBe(true)
  })

  it('отклоняет превышение остатка', () => {
    expect(canBookQuantity(4, 3)).toBe(false)
  })

  it('отклоняет бронирование при нулевом остатке', () => {
    expect(canBookQuantity(1, 0)).toBe(false)
  })

  it('не разрешает недопустимое количество даже при большом остатке', () => {
    expect(canBookQuantity(6, 8)).toBe(false)
  })
})
