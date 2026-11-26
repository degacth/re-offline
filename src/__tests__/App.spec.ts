import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import Antd from 'ant-design-vue'

import App from '../App.vue'
import HomePage from '../views/HomePage.vue'
import PuzzlePage from '../views/PuzzlePage.vue'
import SelectPage from '../views/SelectPage.vue'
import { SUITS, puzzles } from '../data/puzzles'
import type { Suit } from '../data/puzzles'

beforeAll(() => {
  // Ant Design Grid использует matchMedia для адаптивности
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addListener: () => {},
    removeListener: () => {},
  }))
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
    ],
  })
}

async function mountApp(path = '/') {
  const router = createTestRouter()
  await router.push(path)
  await router.isReady()

  const wrapper = mount(App, {
    global: { plugins: [Antd, router] },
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

/** Прокручивает победные анимации до перехода на следующий экран */
async function finishVictoryAnimation() {
  vi.advanceTimersByTime(5000)
  await flushPromises()
}

describe('App', () => {
  it('показывает замок на главной странице', async () => {
    const { wrapper } = await mountApp()

    expect(wrapper.find('.home .lock').exists()).toBe(true)
  })

  it('переходит к первой загадке при нажатии на замок', async () => {
    const { router, wrapper } = await mountApp()

    await wrapper.find('.home .lock').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
    expect(router.currentRoute.value.params.id).toBe('1')
    expect(wrapper.findAll('.suit-card')).toHaveLength(4)
  })

  it('меняет масть карты на следующую по нажатию', async () => {
    const { wrapper } = await mountApp('/puzzle/1')

    const cards = wrapper.findAll('.suit-card')
    expect(cards[0]?.attributes('aria-label')).toContain('пики')

    await cards[0]?.trigger('click')

    expect(cards[0]?.attributes('aria-label')).toContain('червы')
  })

  it('показывает только карты — без подсказок и кнопок проверки', async () => {
    const { wrapper } = await mountApp('/puzzle/1')

    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(4)
    for (const button of buttons) {
      expect(button.classes()).toContain('suit-card')
    }
    expect(wrapper.find('.ant-alert').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Проверить')
  })

  it('не переходит дальше при неверной комбинации', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    await setCombination(wrapper, ['spades', 'spades', 'spades', 'clubs'])
    vi.advanceTimersByTime(5000)
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
  })

  it('запускает победную анимацию перед переходом', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    await setCombination(wrapper, puzzles[0]?.solution ?? [])

    // Первая фаза: карты празднуют, перехода ещё нет
    expect(wrapper.find('.puzzle__cards').classes()).toContain('tada')
    expect(router.currentRoute.value.name).toBe('puzzle')

    // Вторая фаза: карты исчезают
    vi.advanceTimersByTime(800)
    await flushPromises()
    expect(wrapper.find('.puzzle__cards').classes()).toContain('zoomOut')

    // Только после обеих анимаций открывается экран выбора
    await finishVictoryAnimation()
    expect(router.currentRoute.value.name).toBe('select')
  })

  it('открывает экран с двумя замками после верной комбинации', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    await setCombination(wrapper, puzzles[0]?.solution ?? [])
    await finishVictoryAnimation()

    expect(router.currentRoute.value.name).toBe('select')
    expect(wrapper.findAll('.select .lock')).toHaveLength(2)
  })

  it('замок на экране выбора открывает свою загадку', async () => {
    vi.useFakeTimers()
    const { router, wrapper } = await mountApp('/puzzle/1')

    await setCombination(wrapper, puzzles[0]?.solution ?? [])
    await finishVictoryAnimation()

    const locks = wrapper.findAll('.select .lock')
    await locks[1]?.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
    expect(router.currentRoute.value.params.id).toBe('3')
  })
})
