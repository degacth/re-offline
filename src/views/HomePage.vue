<script setup lang="ts">
import { useRouter } from 'vue-router'
import { LockOutlined } from '@ant-design/icons-vue'
import { puzzles } from '@/data/puzzles'

const router = useRouter()

// Первая загадка — точка входа в игру
const firstPuzzle = puzzles[0]

function startGame() {
  if (!firstPuzzle) return
  router.push({ name: 'puzzle', params: { id: firstPuzzle.id } })
}
</script>

<template>
  <div class="home">
    <button
      class="home__castle"
      type="button"
      aria-label="Начать игру — открыть первую загадку"
      @click="startGame"
    >
      <LockOutlined class="home__lock animated pulse infinite" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped lang="sass">
.home
  min-height: 100vh
  display: flex
  align-items: center
  justify-content: center
  padding: 24px
  // Затемняющий слой: замок читается на любом фоне
  background-image: linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.75)), url('/backgrounds/re1.jpg')
  background-position: center
  background-size: cover
  background-repeat: no-repeat

  &__castle
    display: flex
    align-items: center
    justify-content: center
    margin: 0
    padding: 24px 40px
    border: 0
    border-radius: 24px
    background: transparent
    color: #ffffff
    cursor: pointer
    transition: transform 0.2s ease

    &:hover
      transform: scale(1.06)

    &:focus-visible
      outline: 2px solid $purple-500
      outline-offset: 8px

  &__lock
    // Один цикл пульсации — 2 секунды (переменная из animate.css)
    --animate-duration: 2s
    // Размер иконки Ant Design задаётся через font-size
    font-size: clamp(96px, 22vw, 200px)
    color: $red-500
    // Свечение в тон замка, чтобы он не терялся на тёмном фоне
    filter: drop-shadow(0 0 32px rgba(211, 0, 0, 0.55))
</style>
