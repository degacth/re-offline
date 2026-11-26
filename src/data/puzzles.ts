/**
 * Порядок мастей. Он же порядок переключения карты по нажатию:
 * каждая карта циклически меняет масть по этому списку.
 */
export const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'] as const

export type Suit = (typeof SUITS)[number]

/** Общие поля любой загадки */
interface PuzzleBase {
  /** Идентификатор загадки, используется в адресе страницы */
  id: string
  /** Фон страницы загадки — путь от корня `public` */
  background: string
  /**
   * Загадки, которые открываются после решения этой.
   * Пустой массив — загадка последняя в цепочке: после неё показывается финал.
   */
  next: string[]
}

/** Загадка с картами: нужно угадать комбинацию мастей */
export interface SuitsPuzzleConfig extends PuzzleBase {
  kind: 'suits'
  /**
   * Верная комбинация мастей — по одной на карту, слева направо.
   * Количество карт на странице равно длине этого массива.
   */
  solution: Suit[]
}

/** Загадка с сеткой: нужно закрасить заданные клетки */
export interface GridPuzzleConfig extends PuzzleBase {
  kind: 'grid'
  /** Сторона квадратной сетки (7 — сетка 7×7) */
  size: number
  /** Индексы клеток, которые должны быть закрашены: `row * size + col` */
  solution: number[]
}

export type Puzzle = SuitsPuzzleConfig | GridPuzzleConfig

/**
 * Диагонали сетки 7×7 — узор «крест».
 * Ряд 0: 0, 6 · ряд 1: 8, 12 · ряд 2: 16, 18 · ряд 3: 24 · ряд 4: 30, 32
 * ряд 5: 36, 40 · ряд 6: 42, 48
 */
const CROSS_7 = [0, 1,]

export const puzzles: Puzzle[] = [
  {
    id: '1',
    kind: 'suits',
    solution: ['hearts', 'spades', 'spades', 'spades'],
    background: '/backgrounds/re1.jpg',
    next: ['2', '3'],
  },
  {
    id: '2',
    kind: 'grid',
    size: 7,
    solution: CROSS_7,
    background: '/backgrounds/re2.jpg',
    next: [],
  },
  {
    id: '3',
    kind: 'suits',
    // Заглушка: комбинацию нужно задать
    solution: ['diamonds', 'hearts', 'clubs', 'spades'],
    background: '/backgrounds/re3.jpg',
    next: [],
  },
]
