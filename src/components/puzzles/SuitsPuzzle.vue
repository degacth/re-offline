<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { SUITS } from '@/data/puzzles'
import type { SuitsPuzzleConfig } from '@/data/puzzles'
import SuitCard from '@/components/SuitCard.vue'
import { useVictoryTransition } from '@/composables/useVictoryTransition'
import { formatHint } from '@/utils/hint'

const { puzzle } = defineProps<{ puzzle: SuitsPuzzleConfig }>()
const emit = defineEmits<{ solved: [] }>()

const { animationClass, isBusy, celebrate, reset: resetVictory } = useVictoryTransition(() =>
  emit('solved'),
)

// Комбинация хранится индексами в SUITS: переключение не зависит от набора мастей
const picked = ref<number[]>([])

function resetCombination() {
  resetVictory()
  picked.value = puzzle.solution.map(() => 0)
}

// Смена загадки без пересоздания компонента не должна оставлять старую комбинацию
watch(() => puzzle.id, resetCombination, { immediate: true })

const cards = computed(() => picked.value.map((index) => SUITS[index] ?? SUITS[0]))

// Подсказку размечают переносами \r — приводим их к \n и включаем pre-line в стилях
const hintText = computed(() => formatHint(puzzle.hint))

function isSolved(): boolean {
  return cards.value.every((suit, index) => suit === puzzle.solution[index])
}

function cycleSuit(index: number) {
  // Во время победной анимации ввод заблокирован, чтобы не сбить переход
  if (isBusy.value) return

  const current = picked.value[index]
  if (current === undefined) return
  picked.value[index] = (current + 1) % SUITS.length

  // Кнопки проверки нет: верная комбинация сразу запускает победную анимацию
  if (isSolved()) celebrate()
}
</script>

<template>
  <div class="suits-puzzle">
    <p v-if="puzzle.hint" class="suits-puzzle__hint">{{ hintText }}</p>

    <div class="suits-puzzle__cards" :class="animationClass">
      <SuitCard
        v-for="(suit, index) in cards"
        :key="index"
        :suit="suit"
        @press="cycleSuit(index)"
      />
    </div>
  </div>
</template>

<style scoped lang="sass">
.suits-puzzle
  display: flex
  flex-direction: column
  align-items: center
  gap: clamp(16px, 3vw, 32px)

  &__hint
    +hint-block

  &__cards
    display: flex
    justify-content: center
    gap: clamp(8px, 2vw, 16px)

    // Длительности синхронизированы с CELEBRATE_MS и EXIT_MS в useVictoryTransition
    &.animated.tada
      --animate-duration: 0.8s

    &.animated.zoomOut
      --animate-duration: 0.5s
</style>
