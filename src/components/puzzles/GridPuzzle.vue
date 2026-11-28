<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { GridPuzzleConfig } from '@/data/puzzles'
import { useVictoryTransition } from '@/composables/useVictoryTransition'
import { formatHint } from '@/utils/hint'

const { puzzle } = defineProps<{ puzzle: GridPuzzleConfig }>()
const emit = defineEmits<{ solved: [] }>()

const { animationClass, isBusy, celebrate, reset: resetVictory } = useVictoryTransition(() =>
  emit('solved'),
)

// true — клетка закрашена
const filled = ref<boolean[]>([])

function resetGrid() {
  resetVictory()
  filled.value = Array.from({ length: puzzle.size * puzzle.size }, () => false)
}

// Смена загадки без пересоздания компонента не должна оставлять старый узор
watch(() => puzzle.id, resetGrid, { immediate: true })

const target = computed(() => new Set(puzzle.solution))

const hintText = computed(() => formatHint(puzzle.hint))

const isSolved = computed(() =>
  filled.value.every((isFilled, index) => isFilled === target.value.has(index)),
)

const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${puzzle.size}, 1fr)`,
}))

function cellLabel(index: number): string {
  const row = Math.floor(index / puzzle.size) + 1
  const column = (index % puzzle.size) + 1
  return `Ряд ${row}, столбец ${column}: ${filled.value[index] ? 'закрашена' : 'пустая'}`
}

function toggle(index: number) {
  // Во время победной анимации ввод заблокирован, чтобы не сбить переход
  if (isBusy.value) return

  filled.value[index] = !filled.value[index]

  // Кнопки проверки нет: верный узор сразу запускает победную анимацию
  if (isSolved.value) celebrate()
}
</script>

<template>
  <div class="grid-puzzle">
    <p v-if="puzzle.hint" class="grid-puzzle__hint">{{ hintText }}</p>

    <div class="grid-puzzle__board" :class="animationClass" :style="gridStyle">
      <button
        v-for="(isFilled, index) in filled"
        :key="index"
        class="grid-puzzle__cell"
        :class="{ 'grid-puzzle__cell--filled': isFilled }"
        type="button"
        :aria-pressed="isFilled"
        :aria-label="cellLabel(index)"
        @click="toggle(index)"
      />
    </div>
  </div>
</template>

<style scoped lang="sass">
.grid-puzzle
  display: flex
  align-items: center
  justify-content: center
  gap: clamp(24px, 4vw, 48px)
  width: 100%

  // Подсказка слева от сетки — стиль общий, задан миксином.
  // Подсказка занимает левую половину, поле — правую, но на 20% меньше
  // (40% вместо 50%) и по центру своей половины.
  &__hint
    +hint-block
    flex: 0 0 50%
    max-width: none

  &__board
    display: grid
    flex: 0 0 40%
    margin: 0 auto
    gap: clamp(4px, 1vw, 8px)

    // Длительности синхронизированы с CELEBRATE_MS и EXIT_MS в useVictoryTransition
    &.animated.tada
      --animate-duration: 0.8s

    &.animated.zoomOut
      --animate-duration: 0.5s

  &__cell
    aspect-ratio: 1
    padding: 0
    border: 1px solid rgba(255, 255, 255, 0.14)
    border-radius: 6px
    // Пустая клетка — тёмный оттенок палитры, закрашенная — яркий
    background: $purple-800
    cursor: pointer
    transition: background-color 0.15s ease, transform 0.15s ease

    &:hover
      background: $purple-700
      transform: scale(1.06)

    &:focus-visible
      outline: 2px solid $purple-500
      outline-offset: 2px

    &--filled
      background: $red-500

      &:hover
        background: $red-600
</style>
