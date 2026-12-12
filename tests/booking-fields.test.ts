import { describe, expect, it } from 'vitest'
import { isValidEmail, isValidName } from '../src/domain/validation'

describe('isValidName', () => {
  it('принимает имя с пробелами по краям', () => {
    expect(isValidName('  Андрей  ')).toBe(true)
  })

  it('принимает граничную длину имени', () => {
    expect(isValidName('Aa')).toBe(true)
    expect(isValidName('а'.repeat(60))).toBe(true)
  })

  it('отклоняет пустое имя и пробелы', () => {
    expect(isValidName('')).toBe(false)
    expect(isValidName('   ')).toBe(false)
  })

  it('отклоняет имя за пределами допустимой длины', () => {
    expect(isValidName('a')).toBe(false)
    expect(isValidName('а'.repeat(61))).toBe(false)
  })

  it('отклоняет неверный тип имени', () => {
    expect(isValidName(123)).toBe(false)
    expect(isValidName(null)).toBe(false)
  })
})

describe('isValidEmail', () => {
  it('принимает email с пробелами по краям', () => {
    expect(isValidEmail('  test@example.com  ')).toBe(true)
  })

  it('отклоняет пустой email', () => {
    expect(isValidEmail('')).toBe(false)
    expect(isValidEmail('   ')).toBe(false)
  })

  it('отклоняет email неправильного формата', () => {
    expect(isValidEmail('test.example.com')).toBe(false)
    expect(isValidEmail('test@example')).toBe(false)
    expect(isValidEmail('@example.com')).toBe(false)
    expect(isValidEmail('test@@example.com')).toBe(false)
  })

  it('отклоняет внутренние пробелы', () => {
    expect(isValidEmail('test name@example.com')).toBe(false)
  })

  it('проверяет ограничение длины', () => {
    expect(isValidEmail(`${'a'.repeat(115)}@b.co`)).toBe(true)
    expect(isValidEmail(`${'a'.repeat(116)}@b.co`)).toBe(false)
  })

  it('отклоняет неверный тип email', () => {
    expect(isValidEmail(123)).toBe(false)
    expect(isValidEmail(undefined)).toBe(false)
  })
})
