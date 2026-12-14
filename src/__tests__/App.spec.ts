import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'

import App from '../App.vue'
import HomePage from '../views/HomePage.vue'
import PuzzlePage from '../views/PuzzlePage.vue'
import SelectPage from '../views/SelectPage.vue'
import FinishPage from '../views/FinishPage.vue'
import RulesPage from '../views/RulesPage.vue'
import SuitsPuzzle from '../components/puzzles/SuitsPuzzle.vue'
import { SUITS, puzzles } from '../data/puzzles'
import { finishScreen } from '../data/finish'
import { rulesScreen } from '../data/rules'
import type { Liquid, Suit } from '../data/puzzles'

/** Длительности победной анимации из useVictoryTransition */
const CELEBRATE_MS = 800
const EXIT_MS = 500

beforeAll(() => {
  // Ant Design Grid использует matchMedia для адаптивности
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addListener: () => {},
    removeListener: () => {},
  }))

  // jsdom не умеет воспроизводить медиа — подменяем, чтобы клики по замку не падали
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
})

afterEach(() => {
  vi.useRealTimers()
})

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: HomePage },
      { path: '/puzzle/:id', name: 'puzzle', props: true, component: PuzzlePage },
      { path: '/select/:id', name: 'select', props: true, component: SelectPage },
      { path: '/finish', name: 'finish', component: FinishPage },
      { path: '/rules', name: 'rules', component: RulesPage },
    ],
  })
}

async function mountApp(path = '/') {
  const router = createTestRouter()
  await router.push(path)
  await router.isReady()

  // Новый Pinia на каждый тест: прогресс одной загадки не «течёт» в другой тест
  const wrapper = mount(App, {
    global: { plugins: [Antd, createPinia(), router] },
  })

  return { router, wrapper }
}

/** Выставляет комбинацию кликами: каждая карта стартует с первой масти в SUITS */
async function setCombination(wrapper: VueWrapper, solution: Suit[]) {
  const cards = wrapper.findAll('.suit-card')
  for (const [index, suit] of solution.entries()) {
    const target = SUITS.indexOf(suit)
    for (let step = 0; step < target; step += 1) {
      await cards[index]?.trigger('click')
    }
  }
}

/** Закрашивает клетки сетки, которые должны быть закрашены по конфигурации */
async function fillCells(wrapper: VueWrapper, indices: number[]) {
  const cells = wrapper.findAll('.grid-puzzle__cell')
  for (const index of indices) {
    await cells[index]?.trigger('click')
  }
}

/** Комбинация первой загадки — сужаем union, чтобы тип был массивом мастей */
function firstSolution(): Suit[] {
  const puzzle = puzzles[0]
  if (puzzle?.kind !== 'suits') throw new Error('Первая загадка должна быть с картами')
  return puzzle.solution
}

/** Конфигурация загадки с сеткой */
function gridPuzzleConfig() {
  const puzzle = puzzles.find((item) => item.kind === 'grid')
  if (puzzle?.kind !== 'grid') throw new Error('Загадка с сеткой не найдена')
  return puzzle
}

/** Конфигурация загадки с цветными квадратами */
function colorsPuzzleConfig() {
  const puzzle = puzzles.find((item) => item.kind === 'colors')
  if (puzzle?.kind !== 'colors') throw new Error('Загадка с цветными квадратами не найдена')
  return puzzle
}

/** Выставляет цифры на квадратах: каждый квадрат стартует с I */
async function setDigits(wrapper: VueWrapper, solution: number[]) {
  const squares = wrapper.findAll('.colors-puzzle__square')
  for (const [index, value] of solution.entries()) {
    for (let step = 0; step < value; step += 1) {
      await squares[index]?.trigger('click')
    }
  }
}

/** Конфигурация загадки с пробирками */
function tubesPuzzleConfig() {
  const puzzle = puzzles.find((item) => item.kind === 'tubes')
  if (puzzle?.kind !== 'tubes') throw new Error('Загадка с пробирками не найдена')
  return puzzle
}

/** Переливает пробирки заданных цветов кликами по порядку */
async function pourTubes(wrapper: VueWrapper, colors: Liquid[]) {
  for (const color of colors) {
    await wrapper.find(`.tube--${color}`)?.trigger('click')
  }
}

/** Прокручивает победную анимацию до перехода на следующий экран */
async function finishVictory() {
  vi.advanceTimersByTime(CELEBRATE_MS + EXIT_MS)
  await flushPromises()
}

describe('главная страница', () => {
  it('показывает замок', async () => {
    const { wrapper } = await mountApp()

    expect(wrapper.find('.home .lock').exists()).toBe(true)
  })

  it('показывает заголовок RESIDENT EVIL над замком', async () => {
    const { wrapper } = await mountApp()

    expect(wrapper.find('.home__title').text()).toBe('RESIDENT EVIL')
  })

  it('переходит к первой загадке при нажатии на замок', async () => {
    const { router, wrapper } = await mountApp()

    await wrapper.find('.home .lock').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
    expect(router.currentRoute.value.params.id).toBe('1')
  })

  it('запускает звук при нажатии на замок', async () => {
    const { wrapper } = await mountApp()

    const play = vi.spyOn(HTMLMediaElement.prototype, 'play')
    play.mockClear()

    await wrapper.find('.home .lock').trigger('click')
    await flushPromises()

    expect(play).toHaveBeenCalled()
  })
})

describe('загадка с картами', () => {
  it('показывает ровно по одной карте на масть из конфигурации', async () => {
    const { wrapper } = await mountApp('/puzzle/1')

    expect(wrapper.findAll('.suit-card')).toHaveLength(4)
  })

  it('показывает подсказку над блоком с картами', async () => {
    const { wrapper } = await mountApp('/puzzle/1')

    const hint = wrapper.find('.suits-puzzle__hint')
    expect(hint.exists()).toBe(true)
    expect(hint.text()).toContain('играть в карты')

    // Подсказка идёт в разметке раньше карт
    const hintIndex = wrapper.html().indexOf('suits-puzzle__hint')
    const cardsIndex = wrapper.html().indexOf('suits-puzzle__cards')
    expect(hintIndex).toBeGreaterThan(-1)
    expect(hintIndex).toBeLessThan(cardsIndex)
  })

  it('закрывает загадку крестиком и возвращает на предыдущий экран', async () => {
    const { router, wrapper } = await mountApp('/')
    await router.push('/puzzle/1')
    await flushPromises()

    await wrapper.find('.puzzle__close').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('home')
  })

  it('переносит подсказку на новую строку по \\r', () => {
    const config = puzzles[0]
    if (config?.kind !== 'suits') throw new Error('Первая загадка должна быть с картами')

    const wrapper = mount(SuitsPuzzle, {
      props: { puzzle: { ...config, hint: 'Первая строка\rВторая строка' } },
    })

    // text() у test-utils схлопывает пробелы, поэтому проверяем исходный текстовый узел
    expect(wrapper.find('.suits-puzzle__hint').element.textContent).toBe(
      'Первая строка\nВторая строка',
    )
  })

  it('меняет масть карты на следующую по нажатию', async () => {
    const { wrapper } = await mountApp('/puzzle/1')

    const cards = wrapper.findAll('.suit-card')
    expect(cards[0]?.attributes('aria-label')).toContain('пики')

    await cards[0]?.trigger('click')

    expect(cards[0]?.attributes('aria-label')).toContain('червы')
  })

  it('не показывает кнопок проверки — только карты', async () => {
    const { wrapper } = await mountApp('/puzzle/1')

    // Крестик закрытия живёт на странице загадки, а не в блоке с картами
    for (const button of wrapper.findAll('.suits-puzzle button')) {
      expect(button.classes()).toContain('suit-card')
    }
    expect(wrapper.text()).not.toContain('Проверить')
  })

  it('не переходит дальше при неверной комбинации', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    await setCombination(wrapper, ['spades', 'spades', 'spades', 'clubs'])
    vi.advanceTimersByTime(CELEBRATE_MS + EXIT_MS)
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
  })

  it('показывает экран с двумя замками после верной комбинации', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    await setCombination(wrapper, firstSolution())
    await finishVictory()

    expect(router.currentRoute.value.name).toBe('select')
    expect(wrapper.findAll('.select .lock')).toHaveLength(2)
  })
})

describe('загадка с сеткой', () => {
  it('показывает сетку 7×7', async () => {
    const { wrapper } = await mountApp('/puzzle/2')

    expect(wrapper.findAll('.grid-puzzle__cell')).toHaveLength(49)
  })

  it('показывает подсказку слева от сетки', async () => {
    const { wrapper } = await mountApp('/puzzle/2')

    const hint = wrapper.find('.grid-puzzle__hint')
    expect(hint.exists()).toBe(true)
    expect(hint.text()).toContain('надувала шарики')

    // В разметке подсказка идёт раньше сетки — при flex-row это слева
    const html = wrapper.html()
    expect(html.indexOf('grid-puzzle__hint')).toBeLessThan(html.indexOf('grid-puzzle__board'))
  })

  it('закрашивает клетку по первому нажатию и снимает по второму', async () => {
    const { wrapper } = await mountApp('/puzzle/2')

    const cell = wrapper.findAll('.grid-puzzle__cell')[0]
    expect(cell?.classes()).not.toContain('grid-puzzle__cell--filled')

    await cell?.trigger('click')
    expect(cell?.classes()).toContain('grid-puzzle__cell--filled')

    await cell?.trigger('click')
    expect(cell?.classes()).not.toContain('grid-puzzle__cell--filled')
  })

  it('не переходит дальше, если закрашены лишние клетки', async () => {
    vi.useFakeTimers()
    const grid = gridPuzzleConfig()

    // Берём клетки вне решения: узор из них заведомо неверный при любой конфигурации
    const target = new Set(grid.solution)
    const extraCells = Array.from({ length: grid.size * grid.size }, (_, index) => index)
      .filter((index) => !target.has(index))
      .slice(0, 2)

    const { router, wrapper } = await mountApp('/puzzle/2')

    await fillCells(wrapper, extraCells)
    vi.advanceTimersByTime(CELEBRATE_MS + EXIT_MS)
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
  })

  it('не переходит дальше при частичном совпадении узора', async () => {
    vi.useFakeTimers()
    const grid = gridPuzzleConfig()

    const { router, wrapper } = await mountApp('/puzzle/2')

    // Все нужные клетки, кроме последней
    await fillCells(wrapper, grid.solution.slice(0, -1))
    vi.advanceTimersByTime(CELEBRATE_MS + EXIT_MS)
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
  })

  it('переходит дальше после верного узора', async () => {
    vi.useFakeTimers()
    const grid = gridPuzzleConfig()

    const { router, wrapper } = await mountApp('/puzzle/2')

    await fillCells(wrapper, grid.solution)
    await finishVictory()

    expect(router.currentRoute.value.name).toBe('select')
  })

  it('блокирует клики во время победной анимации', async () => {
    vi.useFakeTimers()
    const grid = gridPuzzleConfig()

    const { wrapper } = await mountApp('/puzzle/2')

    await fillCells(wrapper, grid.solution)

    // Клик по уже закрашенной клетке не должен сбрасывать победу
    await wrapper.findAll('.grid-puzzle__cell')[0]?.trigger('click')
    expect(wrapper.find('.suits-puzzle__cards, .grid-puzzle__board').classes()).toContain('tada')
  })
})

describe('загадка с цветными квадратами', () => {
  it('показывает четыре квадрата разных цветов', async () => {
    const { wrapper } = await mountApp('/puzzle/3')

    const squares = wrapper.findAll('.colors-puzzle__square')
    expect(squares).toHaveLength(4)
    expect(squares[0]?.classes()).toContain('colors-puzzle__square--red')
    expect(squares[1]?.classes()).toContain('colors-puzzle__square--green')
    expect(squares[2]?.classes()).toContain('colors-puzzle__square--blue')
    expect(squares[3]?.classes()).toContain('colors-puzzle__square--yellow')
  })

  it('циклически меняет цифру от I до V и обратно к I', async () => {
    const { wrapper } = await mountApp('/puzzle/3')

    const square = wrapper.findAll('.colors-puzzle__square')[0]
    expect(square?.text()).toBe('I')

    for (const expected of ['II', 'III', 'IV', 'V', 'I']) {
      await square?.trigger('click')
      expect(square?.text()).toBe(expected)
    }
  })

  it('не переходит дальше при неверных цифрах', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/3')

    await wrapper.findAll('.colors-puzzle__square')[0]?.trigger('click')
    vi.advanceTimersByTime(CELEBRATE_MS + EXIT_MS)
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
  })

  it('переходит на экран выбора после верных цифр', async () => {
    vi.useFakeTimers()
    const colors = colorsPuzzleConfig()

    const { router, wrapper } = await mountApp('/puzzle/3')

    await setDigits(wrapper, colors.solution)
    await finishVictory()

    // Одна загадка из трёх решена — до финала ещё далеко
    expect(router.currentRoute.value.name).toBe('select')
  })

  it('показывает подсказку слева от квадратов', async () => {
    const { wrapper } = await mountApp('/puzzle/3')

    const hint = wrapper.find('.colors-puzzle__hint')
    expect(hint.exists()).toBe(true)
    expect(hint.text()).toContain('свечи')

    // В разметке подсказка идёт раньше поля — при flex-row это слева
    const html = wrapper.html()
    expect(html.indexOf('colors-puzzle__hint')).toBeLessThan(html.indexOf('colors-puzzle__board'))
  })
})

describe('загадка со словом', () => {
  /** Загадка 4 — «Зимой и летом одним цветом» */
  function wordPuzzleConfig() {
    const config = puzzles.find((p) => p.id === '4')
    if (config?.kind !== 'word') throw new Error('Загадка 4 должна быть со словом')
    return config
  }

  /** Посимвольно «печатает» слово, как игрок на клавиатуре */
  async function typeWord(word: string) {
    for (const letter of word) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: letter }))
    }
    await flushPromises()
  }

  it('показывает блоки по числу букв ответа', async () => {
    const { wrapper } = await mountApp('/puzzle/4')

    expect(wordPuzzleConfig().solution).toBe('КРОВЬ')
    expect(wrapper.findAll('.word-puzzle__slot')).toHaveLength(5)
    // Текст загадки виден игроку
    expect(wrapper.find('.word-puzzle__question').text()).toContain('Зимой и летом')
  })

  it('кладёт буквы в блоки по нажатию клавиш', async () => {
    const { wrapper } = await mountApp('/puzzle/4')

    await typeWord('кро')

    const slots = wrapper.findAll('.word-puzzle__slot')
    expect(slots.map((slot) => slot.text())).toEqual(['К', 'Р', 'О', '', ''])
  })

  it('затирает неверное слово и начинает ввод с первого блока', async () => {
    const { wrapper } = await mountApp('/puzzle/4')

    // Неверное слово из пяти букв
    await typeWord('лес')
    await typeWord('ва')
    expect(wrapper.findAll('.word-puzzle__slot').map((slot) => slot.text())).toEqual([
      '',
      '',
      '',
      '',
      '',
    ])

    // Тот же ввод, что и раньше, теперь начинается заново
    await typeWord('кровь')
    expect(wrapper.findAll('.word-puzzle__slot').map((slot) => slot.text())).toEqual([
      'К',
      'Р',
      'О',
      'В',
      'Ь',
    ])
  })

  it('показывает подсказку под блоками', async () => {
    const { wrapper } = await mountApp('/puzzle/4')

    const hint = wrapper.find('.word-puzzle__hint')
    expect(hint.exists()).toBe(true)
    expect(hint.text()).toContain('фломастером')

    // В разметке блоки идут раньше подсказки — при flex-column это сверху
    const html = wrapper.html()
    expect(html.indexOf('word-puzzle__slots')).toBeLessThan(html.indexOf('word-puzzle__hint'))
  })

  it('переходит на экран выбора после верного слова', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/4')

    await typeWord(wordPuzzleConfig().solution.toLowerCase())
    expect(wrapper.find('.word-puzzle__slots').classes()).toContain('tada')

    await finishVictory()

    expect(router.currentRoute.value.name).toBe('select')
    expect(router.currentRoute.value.params.id).toBe('2')
  })
})

describe('загадка-сборка', () => {
  function assemblyPuzzleConfig() {
    const config = puzzles.find((p) => p.id === '5')
    if (config?.kind !== 'assembly') throw new Error('Загадка 5 должна быть сборкой')
    return config
  }

  /** Нажимает символы по их значению, как игрок кликает по ним мышью */
  async function clickSymbols(wrapper: Awaited<ReturnType<typeof mountApp>>['wrapper'], symbols: string[]) {
    const buttons = wrapper.findAll('.assembly-puzzle__symbol')
    for (const symbol of symbols) {
      const button = buttons.find((item) => item.text() === symbol)
      if (!button) throw new Error(`Символ ${symbol} не найден`)
      await button.trigger('click')
    }
    await flushPromises()
  }

  /** Символы верного рисунка: порядок не важен, сравнение идёт как набор */
  function solutionSymbols(): string[] {
    return assemblyPuzzleConfig().pieces.filter((piece) => piece.correct).map((piece) => piece.symbol)
  }

  /** Символ вне решения — для проверки лишних фрагментов */
  function extraSymbol(): string {
    const solution = new Set(solutionSymbols())
    const symbol = assemblyPuzzleConfig().pieces.find((piece) => !solution.has(piece.symbol))?.symbol
    if (symbol === undefined) throw new Error('В загадке нет лишних символов для запутывания')
    return symbol
  }

  it('показывает символы вокруг области рисунка', async () => {
    const config = assemblyPuzzleConfig()
    const { wrapper } = await mountApp('/puzzle/5')

    expect(wrapper.find('.assembly-puzzle__question').exists()).toBe(false)
    expect(wrapper.findAll('.assembly-puzzle__symbol')).toHaveLength(config.pieces.length)
    expect(wrapper.findAll('.assembly-puzzle__piece')).toHaveLength(0)
  })

  it('не решает загадку несколькими первыми кликами подряд', async () => {
    // Раскладка по кругу берётся из порядка в массиве: верные символы должны
    // быть перемешаны с лишними, иначе случайные клики подряд угадывают ответ
    const config = assemblyPuzzleConfig()
    const correct = config.pieces.map((piece) => piece.correct)

    correct.forEach((isCorrect, index) => {
      if (!isCorrect) return
      // Соседи по кругу: первый и последний элементы массива тоже смежны
      const prev = (index - 1 + correct.length) % correct.length
      const next = (index + 1) % correct.length
      expect(correct[prev]).toBe(false)
      expect(correct[next]).toBe(false)
    })
  })

  it('добавляет символ в рисунок по нажатию и убирает по повторному', async () => {
    const first = solutionSymbols()[0]
    if (first === undefined) throw new Error('В решении нет символов')

    const { wrapper } = await mountApp('/puzzle/5')

    await clickSymbols(wrapper, [first])
    expect(wrapper.findAll('.assembly-puzzle__piece').map((piece) => piece.text())).toEqual([first])

    await clickSymbols(wrapper, [first])
    expect(wrapper.findAll('.assembly-puzzle__piece')).toHaveLength(0)
  })

  it('не решает загадку, пока в рисунке есть лишний символ', async () => {
    vi.useFakeTimers()

    const { router, wrapper } = await mountApp('/puzzle/5')

    // Сначала неправильный — он мешает сборке
    await clickSymbols(wrapper, [extraSymbol()])
    // Теперь все правильные, но лишний уже в рисунке → не решает
    await clickSymbols(wrapper, solutionSymbols())
    vi.advanceTimersByTime(CELEBRATE_MS + EXIT_MS)
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
  })

  it('показывает подсказку под полем', async () => {
    const { wrapper } = await mountApp('/puzzle/5')

    const hint = wrapper.find('.assembly-puzzle__hint')
    expect(hint.exists()).toBe(true)

    // В разметке поле идёт раньше подсказки — при flex-column это сверху
    const html = wrapper.html()
    expect(html.indexOf('assembly-puzzle__field')).toBeLessThan(html.indexOf('assembly-puzzle__hint'))
  })

  it('переходит на экран выбора, когда собран верный набор в любом порядке', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/5')

    // Порядок не важен: решение проверяется как набор символов
    await clickSymbols(wrapper, solutionSymbols().reverse())
    expect(wrapper.find('.assembly-puzzle__canvas').classes()).toContain('tada')

    await finishVictory()

    expect(router.currentRoute.value.name).toBe('select')
    expect(router.currentRoute.value.params.id).toBe('2')
  })
})

describe('загадка с пробирками', () => {
  it('ставит капли в штатив справа от переменной пробирки, а цель — вниз', async () => {
    const { wrapper } = await mountApp('/puzzle/6')

    const config = tubesPuzzleConfig()
    // На штативе пробирки-источники: три с цветом + одна переменная
    expect(wrapper.findAll('.tubes-puzzle__rack .tube')).toHaveLength(config.tubes.length + 1)
    expect(wrapper.find('.tubes-puzzle__rack .tube--none').exists()).toBe(true)

    // Капли относятся к переменной пробирке, поэтому стоят в штативе сразу за ней
    const html = wrapper.html()
    const dots = html.indexOf('tubes-puzzle__dots')
    expect(dots).toBeGreaterThan(html.indexOf('tube--none'))
    expect(dots).toBeLessThan(html.indexOf('tubes-puzzle__result'))
    expect(wrapper.findAll('.tubes-puzzle__dots .dot')).toHaveLength(config.choices.length)

    // Целевая пробирка одна и стоит в нижнем ряду, под штативом
    expect(wrapper.findAll('.tubes-puzzle__result .tube--target')).toHaveLength(1)
  })

  it('не даёт перелить пробирку, пока её цвет не выбран', async () => {
    const { wrapper } = await mountApp('/puzzle/6')

    expect(wrapper.find('.tube--none').attributes('disabled')).toBeDefined()
  })

  it('решается выбором верного цвета и переливанием по порядку', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/6')

    await wrapper.find('.dot--purple').trigger('click')
    await pourTubes(wrapper, tubesPuzzleConfig().solution)

    expect(wrapper.find('.tubes-puzzle__board').classes()).toContain('tada')

    await finishVictory()

    expect(router.currentRoute.value.name).toBe('select')
    expect(router.currentRoute.value.params.id).toBe('2')
  })

  it('не решает верный порядок, но неверный цвет четвёртой пробирки', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/6')

    // Красный вместо фиолетового — слои не сходятся с ответом
    await wrapper.find('.dot--red').trigger('click')
    await pourTubes(wrapper, ['green', 'yellow', 'red', 'orange'])
    vi.advanceTimersByTime(CELEBRATE_MS + EXIT_MS)
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
  })

  it('не решает переливанием не в том порядке', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/6')

    await wrapper.find('.dot--purple').trigger('click')
    // Те же цвета, но фиолетовый налит раньше жёлтого
    await pourTubes(wrapper, ['green', 'purple', 'yellow', 'orange'])
    vi.advanceTimersByTime(CELEBRATE_MS + EXIT_MS)
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
  })

  it('клик по целевой пробирке возвращает жидкость и позволяет налить заново', async () => {
    vi.useFakeTimers()
    const { wrapper } = await mountApp('/puzzle/6')

    await wrapper.find('.dot--purple').trigger('click')
    await pourTubes(wrapper, ['green', 'yellow'])
    expect(wrapper.findAll('.tube__fill--layer')).toHaveLength(2)

    await wrapper.find('.tube--target').trigger('click')
    expect(wrapper.findAll('.tube__fill--layer')).toHaveLength(0)
    // Пробирки снова полны и кликабельны
    expect(wrapper.find('.tube--green').attributes('disabled')).toBeUndefined()

    // После сброса загадка решается
    await pourTubes(wrapper, tubesPuzzleConfig().solution)
    expect(wrapper.find('.tubes-puzzle__board').classes()).toContain('tada')
  })

  it('блокирует выбор цвета во время победной анимации', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/6')

    await wrapper.find('.dot--purple').trigger('click')
    await pourTubes(wrapper, tubesPuzzleConfig().solution)
    expect(wrapper.find('.tubes-puzzle__board').classes()).toContain('tada')

    // Анимация идёт: клик по капле не меняет цвет и не сбивает победу
    await wrapper.find('.dot--cyan').trigger('click')
    await finishVictory()

    expect(router.currentRoute.value.name).toBe('select')
    expect(router.currentRoute.value.params.id).toBe('2')
  })

  it('показывает подсказку слева от поля', async () => {
    const { wrapper } = await mountApp('/puzzle/6')

    const hint = wrapper.find('.tubes-puzzle__hint')
    expect(hint.exists()).toBe(true)

    // В разметке подсказка идёт раньше поля — при flex-row это слева
    const html = wrapper.html()
    expect(html.indexOf('tubes-puzzle__hint')).toBeLessThan(html.indexOf('tubes-puzzle__board'))
  })
})

describe('экран выбора загадок', () => {
  it('показывает замки при прямом заходе без пройденного прогресса', async () => {
    const { wrapper } = await mountApp('/select/1')

    // /select/1 — экран первого этапа: загадки 2 и 3
    expect(wrapper.findAll('.select .lock')).toHaveLength(2)
  })

  it('показывает активные замки, когда все загадки этапа реализованы', async () => {
    const { wrapper } = await mountApp('/select/2')

    // Загадки 4, 5 и 6 реализованы — без прогресса активны все замки этапа
    expect(wrapper.findAll('.select .lock')).toHaveLength(3)
    expect(wrapper.findAll('.select .lock--disabled')).toHaveLength(0)
  })

  it('показывает подсказки над и под замками на первом экране выбора', async () => {
    const { wrapper } = await mountApp('/select/1')

    const hints = wrapper.findAll('.select__hint')
    expect(hints).toHaveLength(2)
    expect(hints[0]?.text()).toContain('шкафчике')
    expect(hints[1]?.text()).toContain('стань живым')

    // Порядок в разметке: подсказка — замки — подсказка
    const html = wrapper.html()
    expect(html.indexOf('select__hint--top')).toBeLessThan(html.indexOf('select__locks'))
    expect(html.indexOf('select__locks')).toBeLessThan(html.indexOf('select__hint--bottom'))
  })

  it('показывает подсказки над и под замками на втором экране выбора', async () => {
    const { wrapper } = await mountApp('/select/2')

    const hints = wrapper.findAll('.select__hint')
    expect(hints).toHaveLength(2)
    // Регистр в текстах подсказок правится по ходу игры, поэтому проверяем без его учёта
    expect(hints[0]?.text().toLowerCase()).toContain('любимые вещи')
    expect(hints[1]?.text().toLowerCase()).toContain('иди на свет')

    // Порядок в разметке: подсказка — замки — подсказка
    const html = wrapper.html()
    expect(html.indexOf('select__hint--top')).toBeLessThan(html.indexOf('select__locks'))
    expect(html.indexOf('select__locks')).toBeLessThan(html.indexOf('select__hint--bottom'))
  })

  it('не показывает подсказки на экране без них', async () => {
    const { wrapper } = await mountApp('/select/3')

    expect(wrapper.findAll('.select__hint')).toHaveLength(0)
  })

  it('замок открывает свою загадку', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    await setCombination(wrapper, firstSolution())
    await finishVictory()

    await wrapper.findAll('.select .lock')[1]?.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
    expect(router.currentRoute.value.params.id).toBe('3')
  })

  it('не ведёт на загадку по нажатию на неактивный замок', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    await setCombination(wrapper, firstSolution())
    await finishVictory()

    // Решаем загадку 2 и возвращаемся на экран выбора
    await router.push('/puzzle/2')
    await flushPromises()
    await fillCells(wrapper, gridPuzzleConfig().solution)
    await finishVictory()

    const solvedLock = wrapper.find('.select .lock--disabled')
    expect(solvedLock.exists()).toBe(true)

    await solvedLock.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('select')
    expect(router.currentRoute.value.params.id).toBe('1')
  })

  it('не ведёт на финал, пока этап не закрыт', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    // Решаем первую загадку
    await setCombination(wrapper, firstSolution())
    await finishVictory()

    // Решаем вторую из двух открывшихся
    await router.push('/puzzle/2')
    await flushPromises()
    await fillCells(wrapper, gridPuzzleConfig().solution)
    await finishVictory()

    // Этап не закрыт (загадка 3 не решена) — остаёмся на его экране
    expect(router.currentRoute.value.name).toBe('select')
    expect(router.currentRoute.value.params.id).toBe('1')
    // Замки 2 и 3: решённый остаётся видимым, но неактивным
    expect(wrapper.findAll('.select .lock')).toHaveLength(2)
    expect(wrapper.findAll('.select .lock--disabled')).toHaveLength(1)
  })

  it('открывает следующий этап, когда все загадки этапа решены', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    // Закрываем весь первый этап: загадки 1, 2 и 3
    await setCombination(wrapper, firstSolution())
    await finishVictory()

    await router.push('/puzzle/2')
    await flushPromises()
    await fillCells(wrapper, gridPuzzleConfig().solution)
    await finishVictory()

    await router.push('/puzzle/3')
    await flushPromises()
    await setDigits(wrapper, colorsPuzzleConfig().solution)
    await finishVictory()

    // Следующий этап — /select/2 с тремя реализованными загадками
    expect(router.currentRoute.value.name).toBe('select')
    expect(router.currentRoute.value.params.id).toBe('2')
    expect(wrapper.findAll('.select .lock')).toHaveLength(3)
    // Все три загадки реализованы — ни одной неактивной
    expect(wrapper.findAll('.select .lock--disabled')).toHaveLength(0)
  })
})

describe('финальный экран', () => {
  function wordConfig() {
    const config = puzzles.find((p) => p.id === '4')
    if (config?.kind !== 'word') throw new Error('Загадка 4 должна быть со словом')
    return config
  }

  function assemblyConfig() {
    const config = puzzles.find((p) => p.id === '5')
    if (config?.kind !== 'assembly') throw new Error('Загадка 5 должна быть сборкой')
    return config
  }

  /** Посимвольно «печатает» слово, как игрок на клавиатуре */
  async function typeWord(word: string) {
    for (const letter of word) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: letter }))
    }
    await flushPromises()
  }

  /** Собирает верный рисунок кликами по символам */
  async function collectPieces(wrapper: VueWrapper) {
    const correct = assemblyConfig()
      .pieces.filter((piece) => piece.correct)
      .map((piece) => piece.symbol)
    const buttons = wrapper.findAll('.assembly-puzzle__symbol')
    for (const symbol of correct) {
      const button = buttons.find((item) => item.text() === symbol)
      await button?.trigger('click')
    }
  }

  it('показывает тексты из конфига финала', async () => {
    const { wrapper } = await mountApp('/finish')

    expect(wrapper.find('.finish__title').text()).toBe(finishScreen.title)
    // text() в VTU обрезает пробелы по краям, а текст финала заканчивается \n
    expect(wrapper.find('.finish__text').text()).toBe(finishScreen.text.trim())
    expect(wrapper.text()).toContain(finishScreen.buttonLabel)
  })

  it('открывает финал, когда закрыт последний этап', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/4')

    // Загадка 4 — слово с клавиатуры
    await typeWord(wordConfig().solution)
    await finishVictory()
    expect(router.currentRoute.value.name).toBe('select')

    // Загадка 5 — сборка рисунка
    await router.push('/puzzle/5')
    await flushPromises()
    await collectPieces(wrapper)
    await finishVictory()
    expect(router.currentRoute.value.name).toBe('select')

    // Загадка 6 — пробирки: закрывает последний этап
    await router.push('/puzzle/6')
    await flushPromises()
    await wrapper.find('.dot--purple').trigger('click')
    await pourTubes(wrapper, tubesPuzzleConfig().solution)
    await finishVictory()

    expect(router.currentRoute.value.name).toBe('finish')
    expect(wrapper.find('.finish__title').text()).toBe(finishScreen.title)
  })

  it('не ведёт на финал, пока в последнем этапе есть нерешённые загадки', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/4')

    await typeWord(wordConfig().solution)
    await finishVictory()

    expect(router.currentRoute.value.name).toBe('select')
    expect(router.currentRoute.value.params.id).toBe('2')
  })

  it('ведёт на финал с экрана выбора, если последний этап уже закрыт', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/4')

    await typeWord(wordConfig().solution)
    await finishVictory()

    await router.push('/puzzle/5')
    await flushPromises()
    await collectPieces(wrapper)
    await finishVictory()

    await router.push('/puzzle/6')
    await flushPromises()
    await wrapper.find('.dot--purple').trigger('click')
    await pourTubes(wrapper, tubesPuzzleConfig().solution)
    await finishVictory()

    expect(router.currentRoute.value.name).toBe('finish')

    // Прямой заход на экран выбора после прохождения — снова на финал
    await router.push('/select/2')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('finish')
  })

  it('не отдаёт закрытый первый этап за пройденную игру', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    // Единственная загадка первого этапа решена — это следующий этап, а не финал
    await setCombination(wrapper, firstSolution())
    await finishVictory()

    expect(router.currentRoute.value.name).toBe('select')
    expect(router.currentRoute.value.params.id).toBe('1')
  })
})

describe('неизвестная загадка', () => {
  it('показывает сообщение об отсутствии', async () => {
    const { wrapper } = await mountApp('/puzzle/99')

    expect(wrapper.text()).toContain('Загадка не найдена')
  })
})

describe('скрытая страница правил', () => {
  /** Зажимает клавиши по одной, как игрок держит их одновременно */
  function press(...codes: string[]) {
    for (const code of codes) {
      window.dispatchEvent(new KeyboardEvent('keydown', { code }))
    }
  }

  const SECRET_KEYS = ['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight']

  it('открывается по Shift + Ctrl с обеих сторон клавиатуры', async () => {
    const { router } = await mountApp('/')

    press(...SECRET_KEYS)
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('rules')
  })

  it('не открывается, если зажата только одна сторона', async () => {
    const { router } = await mountApp('/')

    press('ShiftLeft', 'ControlLeft')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('home')
  })

  it('не открывается после отпускания клавиши', async () => {
    const { router } = await mountApp('/')

    press('ShiftLeft', 'ShiftRight', 'ControlLeft')
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ControlLeft' }))
    press('ControlRight')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('home')
  })

  it('показывает тексты из конфига правил', async () => {
    const { wrapper } = await mountApp('/rules')

    expect(wrapper.find('.rules__title').text()).toBe(rulesScreen.title)
    expect(wrapper.findAll('.rules__section')).toHaveLength(rulesScreen.sections.length)
    for (const section of rulesScreen.sections) {
      expect(wrapper.text()).toContain(section.heading)
    }
  })

  it('крестик возвращает на предыдущий экран', async () => {
    const { router, wrapper } = await mountApp('/')
    await router.push('/rules')
    await flushPromises()

    await wrapper.find('.rules__close').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('home')
  })

  it('рендерит картинку и ссылку на файл, если они заданы', async () => {
    // Добавляем раздел с картинкой и ссылкой прямо в конфиг на время теста
    rulesScreen.sections.push({
      image: { src: '/rules/scheme.png', alt: 'Схема' },
      link: { href: '/rules/answer.pdf', label: 'Скачать файл' },
    })

    try {
      const { wrapper } = await mountApp('/rules')

      const image = wrapper.find('.rules__image')
      expect(image.attributes('src')).toBe('/rules/scheme.png')
      expect(image.attributes('alt')).toBe('Схема')
      expect(wrapper.find('.rules__caption').text()).toBe('Схема')

      const link = wrapper.find('.rules__link')
      expect(link.attributes('href')).toBe('/rules/answer.pdf')
      expect(link.attributes('target')).toBe('_blank')
      expect(link.text()).toBe('Скачать файл')
    } finally {
      rulesScreen.sections.pop()
    }
  })
})
