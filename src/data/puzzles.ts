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
  /** Текстовая подсказка, показывается над игровым полем (необязательна) */
  hint?: string
  /**
   * Загадки, которые открываются после решения этой.
   * Финальный экран зависит не от пустого списка, а от того, решены ли все
   * загадки (см. `useProgressStore`).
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

/**
 * Римские цифры для загадки с цветными квадратами.
 * Индекс в массиве — это значение, которое хранится в конфигурации.
 */
export const ROMAN = ['I', 'II', 'III', 'IV', 'V'] as const

export type Roman = (typeof ROMAN)[number]

/** Цвета квадратов; порядок фиксирован и задаёт расположение в сетке 2×2 */
export const SQUARE_COLORS = ['red', 'green', 'blue', 'yellow'] as const

export type SquareColor = (typeof SQUARE_COLORS)[number]

/** Загадка с цветными квадратами: нужно выставить римские цифры */
export interface ColorsPuzzleConfig extends PuzzleBase {
  kind: 'colors'
  /**
   * Верные цифры — по одной на квадрат в порядке SQUARE_COLORS.
   * Значение — индекс в ROMAN: 0 = I, 4 = V.
   */
  solution: number[]
}

export type Puzzle = SuitsPuzzleConfig | GridPuzzleConfig | ColorsPuzzleConfig

/**
 * Клетки, которые нужно закрасить в сетке 7×7.
 * Индекс клетки: `row * 7 + col`.
 */
const GRID_7_SOLUTION = [0, 1]

export const puzzles: Puzzle[] = [
  {
    id: '1',
    kind: 'suits',
    hint:
      'Мы с сестрой часто любили играть в карты. Разбрасывали их по всем комнатам ' +
      'в доме, но потом всегда убирали.\n\n Последний раз мы не смогли найти четыре карты, ' +
      'может они где-то так и лежат. Ну ладно, потом походим по комнатам, поищим.',
    solution: ['hearts', 'spades', 'spades', 'spades'],
    background: '/backgrounds/re1.jpg',
    next: ['2', '3'],
  },
  {
    id: '2',
    kind: 'grid',
    size: 7,
    hint:
      'Я очень любил этот пазл, всё время разгадывал перед сном. Однажды сестра ' +
      'обиделась на меня, разрезала шаблон решения, и где-то спрятала.\n\n' +
      'Я не знаю где куски шаблона, но я видел, как она перед этим надувала шарики, ' +
      'возможно это связано.',
    solution: GRID_7_SOLUTION,
    background: '/backgrounds/re2.jpg',
    // Вторая тройка загадок пока не реализована: замки видны на /select/2
    next: ['4', '5', '6'],
  },
  {
    id: '3',
    kind: 'colors',
    hint: 'Мы любили по вечерам выключать свет в доме, и зажигать свечи в ' +
    'каждой комнате. Ещё на свечи мы крепили записки с секретными символами, ' +
    'и только при помощи горячего света свечи эти записки можно прочитать. \n\n' +
    'Мама ни когда не догадывалась что там написано, а мы знали способ как их прочитать.',
    // Верные цифры для квадратов в порядке: красный, зелёный, синий, жёлтый
    solution: [0, 0, 0, 1],
    background: '/backgrounds/re3.jpg',
    next: ['4', '5', '6'],
  },
]
