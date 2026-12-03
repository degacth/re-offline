<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { CloseOutlined } from '@ant-design/icons-vue'
import { puzzles } from '@/data/puzzles'
import { stageOf, stagePuzzleIds } from '@/data/stages'
import { useProgressStore } from '@/stores/progress'
import SuitsPuzzle from '@/components/puzzles/SuitsPuzzle.vue'
import GridPuzzle from '@/components/puzzles/GridPuzzle.vue'
import ColorsPuzzle from '@/components/puzzles/ColorsPuzzle.vue'
import WordPuzzle from '@/components/puzzles/WordPuzzle.vue'
import AssemblyPuzzle from '@/components/puzzles/AssemblyPuzzle.vue'
import TubesPuzzle from '@/components/puzzles/TubesPuzzle.vue'

const { id } = defineProps<{ id: string }>()

const router = useRouter()
const progress = useProgressStore()

const puzzle = computed(() => puzzles.find((item) => item.id === id))

// Тип сужается заранее: в шаблоне TS-narrowing по union ненадёжен
const suitsPuzzle = computed(() => (puzzle.value?.kind === 'suits' ? puzzle.value : null))
const gridPuzzle = computed(() => (puzzle.value?.kind === 'grid' ? puzzle.value : null))
const colorsPuzzle = computed(() => (puzzle.value?.kind === 'colors' ? puzzle.value : null))
const wordPuzzle = computed(() => (puzzle.value?.kind === 'word' ? puzzle.value : null))
const assemblyPuzzle = computed(() => (puzzle.value?.kind === 'assembly' ? puzzle.value : null))
const tubesPuzzle = computed(() => (puzzle.value?.kind === 'tubes' ? puzzle.value : null))

// Фон подставляется из данных загадки, а не из стилей компонента
const backgroundStyle = computed(() => {
  const current = puzzle.value
  if (!current) return undefined
  return {
    // Слой затемнения сильный: элементы загадки должны читаться на любой картинке
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.0), rgba(0, 0, 0, 0.5)), url(${current.background})`,
  }
})

/**
 * Победа: помечаем загадку решённой и уходим с её страницы.
 * Закрыт последний этап — открываем финальный экран.
 * Пока в этапе есть нерешённые загадки — возвращаемся на его экран,
 * где решённый замок гаснет. Решён этап целиком — открываем следующий.
 */
function goToSelect() {
  const current = puzzle.value
  if (!current) return
  progress.markSolved(current.id)

  if (progress.gameFinished) {
    router.push({ name: 'finish' })
    return
  }

  const stage = stageOf(current.id)
  const stageCleared = stagePuzzleIds(stage).every((id) => progress.isSolved(id))
  const screen = stageCleared ? stage : stage - 1

  router.push({ name: 'select', params: { id: String(screen) } })
}

/** Закрыть загадку и вернуться на экран выбора */
function closePuzzle() {
  const current = puzzle.value
  if (!current) return
  router.back()
}
</script>

<template>
  <div class="puzzle" :style="backgroundStyle">
    <button
      v-if="puzzle"
      class="puzzle__close"
      type="button"
      aria-label="Закрыть загадку и вернуться к выбору"
      @click="closePuzzle"
    >
      <CloseOutlined />
    </button>

    <SuitsPuzzle v-if="suitsPuzzle" :puzzle="suitsPuzzle" @solved="goToSelect" />
    <GridPuzzle v-else-if="gridPuzzle" :puzzle="gridPuzzle" @solved="goToSelect" />
    <ColorsPuzzle v-else-if="colorsPuzzle" :puzzle="colorsPuzzle" @solved="goToSelect" />

    <WordPuzzle v-else-if="wordPuzzle" :puzzle="wordPuzzle" @solved="goToSelect" />

    <AssemblyPuzzle v-else-if="assemblyPuzzle" :puzzle="assemblyPuzzle" @solved="goToSelect" />

    <TubesPuzzle v-else-if="tubesPuzzle" :puzzle="tubesPuzzle" @solved="goToSelect" />

    <a-result
      v-else
      class="puzzle__screen"
      status="404"
      title="Загадка не найдена"
      sub-title="Такой загадки ещё нет в игре."
    >
      <template #extra>
        <router-link to="/">
          <a-button type="primary">Вернуться к замку</a-button>
        </router-link>
      </template>
    </a-result>
  </div>
</template>

<style scoped lang="sass">
.puzzle
  position: relative
  min-height: 100vh
  display: flex
  align-items: center
  justify-content: center
  padding: 24px
  background-position: center
  background-size: cover
  background-repeat: no-repeat

  // Крестик закрытия в левом верхнем углу, поверх фона загадки
  &__close
    position: absolute
    top: 24px
    left: 24px
    display: flex
    align-items: center
    justify-content: center
    width: 48px
    height: 48px
    padding: 0
    border: 1px solid rgba(255, 255, 255, 0.2)
    border-radius: 50%
    background: rgba(0, 0, 0, 0.5)
    color: $text-primary
    font-size: 24px
    cursor: pointer
    transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease

    &:hover
      transform: scale(1.08)
      background: $red-700
      color: #fff

    &:focus-visible
      outline: 2px solid $purple-500
      outline-offset: 4px

  &__screen
    max-width: 480px
</style>
