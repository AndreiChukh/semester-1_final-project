import { describe, expect, it } from 'vitest'
import { parseBookingInput } from '../src/domain/validation'

const input = {
  itemId: 'item-a',
  name: 'Андрей',
  email: 'test@example.com',
  quantity: 2,
}

describe('parseBookingInput', () => {
  it('подготавливает корректную заявку', () => {
    expect(parseBookingInput(input)).toEqual({
      ...input,
      comment: '',
    })
  })

  it('убирает пробелы по краям имени и email', () => {
    const result = parseBookingInput({
      ...input,
      name: '  Андрей  ',
      email: '  test@example.com  ',
    })

    expect(result.name).toBe('Андрей')
    expect(result.email).toBe('test@example.com')
  })

  it('сохраняет символы комментария без изменений', () => {
    const comment = '  <b>пример</b>  '

    const result = parseBookingInput({
      ...input,
      comment,
    })

    expect(result.comment).toBe(comment)
  })

  it('отклоняет значение, которое не является объектом заявки', () => {
    expect(() => parseBookingInput(null)).toThrow()
    expect(() => parseBookingInput([])).toThrow()
    expect(() => parseBookingInput('заявка')).toThrow()
  })

  it('отклоняет неизвестные поля', () => {
    expect(() =>
      parseBookingInput({
        ...input,
        status: 'active',
      }),
    ).toThrow()
  })

  it('отклоняет отсутствие обязательного поля', () => {
    const { name, ...withoutName } = input

    expect(name).toBe('Андрей')
    expect(() => parseBookingInput(withoutName)).toThrow()
  })

  it('отклоняет пустой идентификатор встречи', () => {
    expect(() =>
      parseBookingInput({
        ...input,
        itemId: '   ',
      }),
    ).toThrow()
  })

  it('отклоняет неверный email', () => {
    expect(() =>
      parseBookingInput({
        ...input,
        email: 'wrong',
      }),
    ).toThrow()
  })

  it('не преобразует строковое количество в число', () => {
    expect(() =>
      parseBookingInput({
        ...input,
        quantity: '2',
      }),
    ).toThrow()
  })

  it('отклоняет слишком длинный комментарий', () => {
    expect(() =>
      parseBookingInput({
        ...input,
        comment: 'а'.repeat(201),
      }),
    ).toThrow()
  })
})
