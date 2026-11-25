import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import Antd from 'ant-design-vue'
import App from '../App.vue'

describe('App', () => {
  it('mounts renders properly', () => {
    const wrapper = mount(App, {
      global: {
        plugins: [Antd],
      },
    })
    expect(wrapper.text()).toContain('You did it!')
  })
})
