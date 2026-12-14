import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomePage.vue'),
    },
    {
      path: '/puzzle/:id',
      name: 'puzzle',
      // `props: true` передаёт параметр адреса как prop — страница не зависит от $route
      props: true,
      component: () => import('@/views/PuzzlePage.vue'),
    },
    {
      path: '/select/:id',
      name: 'select',
      props: true,
      component: () => import('@/views/SelectPage.vue'),
    },
    {
      path: '/finish',
      name: 'finish',
      component: () => import('@/views/FinishPage.vue'),
    },
    {
      // Скрытая страница правил: открывается хоткеем Shift+Ctrl с обеих сторон
      path: '/rules',
      name: 'rules',
      component: () => import('@/views/RulesPage.vue'),
    },
  ],
})

export default router
