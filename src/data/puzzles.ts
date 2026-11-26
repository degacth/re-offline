/**
 * Порядок мастей. Он же порядок переключения карты по нажатию:
 * каждая карта циклически меняет масть по этому списку.
 */
export const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'] as const

export type Suit = (typeof SUITS)[number]

/**
 * Описание загадки.
 * Загадки хранятся данными, а не разметкой: один общий компонент страницы
 * показывает нужную запись по `id` из адреса.
 */
export interface Puzzle {
  /** Идентификатор загадки, используется в адресе страницы */
  id: string
  /**
   * Верная комбинация мастей — по одной на карту, слева направо.
   * Количество карт на странице равно длине этого массива.
   */
  solution: Suit[]
  /** Фон страницы загадки — путь от корня `public` */
  background: string
  /**
   * Загадки, которые открываются после решения этой.
   * Пустой массив — загадка последняя в цепочке.
   */
  next: string[]
}

export const puzzles: Puzzle[] = [
  {
    id: '1',
    solution: ['hearts', 'clubs', 'diamonds', 'clubs'],
    background: '/backgrounds/re1.jpg',
    next: ['2', '3'],
  },
  {
    id: '2',
    // Заглушка: комбинацию нужно задать
    solution: ['clubs', 'diamonds', 'hearts', 'spades'],
    background: '/backgrounds/re2.jpg',
    next: [],
  },
  {
    id: '3',
    // Заглушка: комбинацию нужно задать
    solution: ['diamonds', 'hearts', 'clubs', 'spades'],
    background: '/backgrounds/re3.jpg',
    next: [],
  },
]
