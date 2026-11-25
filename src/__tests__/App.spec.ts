import { describe, it, expect, vi, beforeAll } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import Antd from 'ant-design-vue'

import App from '../App.vue'
import HomePage from '../views/HomePage.vue'
import PuzzlePage from '../views/PuzzlePage.vue'

beforeAll(() => {
  // Ant Design Grid использует matchMedia для адаптивности
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addListener: () => {},
    removeListener: () => {},
  }))
})

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: HomePage },
      { path: '/puzzle/:id', name: 'puzzle', props: true, component: PuzzlePage },
    ],
  })
}

async function mountApp() {
  const router = createTestRouter()
  await router.push('/')
  await router.isReady()

  const wrapper = mount(App, {
    global: { plugins: [Antd, router] },
  })

  return { router, wrapper }
}

describe('App', () => {
  it('показывает замок на главной странице', async () => {
    const { wrapper } = await mountApp()

    expect(wrapper.find('.home__castle').exists()).toBe(true)
  })

  it('переходит к первой загадке при нажатии на замок', async () => {
    const { router, wrapper } = await mountApp()

    await wrapper.find('.home__castle').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('puzzle')
    expect(router.currentRoute.value.params.id).toBe('1')
    expect(wrapper.text()).toContain('Не лает, не кусает')
  })

  it('принимает верный ответ без учёта регистра', async () => {
    const { router, wrapper } = await mountApp()

    await router.push('/puzzle/1')
    await flushPromises()

    await wrapper.find('input').setValue('  Замок ')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('Верно!')
  })
})
