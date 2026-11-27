<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { puzzles } from '@/data/puzzles'
import { useProgressStore } from '@/stores/progress'
import SuitsPuzzle from '@/components/puzzles/SuitsPuzzle.vue'
import GridPuzzle from '@/components/puzzles/GridPuzzle.vue'
import ColorsPuzzle from '@/components/puzzles/ColorsPuzzle.vue'

const { id } = defineProps<{ id: string }>()

const router = useRouter()
const progress = useProgressStore()

const puzzle = computed(() => puzzles.find((item) => item.id === id))

// Тип сужается заранее: в шаблоне TS-narrowing по union ненадёжен
const suitsPuzzle = computed(() => (puzzle.value?.kind === 'suits' ? puzzle.value : null))
const gridPuzzle = computed(() => (puzzle.value?.kind === 'grid' ? puzzle.value : null))
const colorsPuzzle = computed(() => (puzzle.value?.kind === 'colors' ? puzzle.value : null))

// Фон подставляется из данных загадки, а не из стилей компонента
const backgroundStyle = computed(() => {
  const current = puzzle.value
  if (!current) return undefined
  return {
    // Слой затемнения сильный: элементы загадки должны читаться на любой картинке
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.86)), url(${current.background})`,
  }
})

/** Победа: помечаем загадку решённой и переходим на экран выбора */
function goToSelect() {
  const current = puzzle.value
  if (!current) return
  progress.markSolved(current.id)
  router.push({ name: 'select', params: { id: current.id } })
}
</script>

<template>
  <div class="puzzle" :style="backgroundStyle">
    <SuitsPuzzle v-if="suitsPuzzle" :puzzle="suitsPuzzle" @solved="goToSelect" />
    <GridPuzzle v-else-if="gridPuzzle" :puzzle="gridPuzzle" @solved="goToSelect" />
    <ColorsPuzzle v-else-if="colorsPuzzle" :puzzle="colorsPuzzle" @solved="goToSelect" />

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
  min-height: 100vh
  display: flex
  align-items: center
  justify-content: center
  padding: 24px
  background-position: center
  background-size: cover
  background-repeat: no-repeat

  &__screen
    max-width: 480px
</style>
