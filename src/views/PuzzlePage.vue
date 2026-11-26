<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { SUITS, puzzles } from '@/data/puzzles'
import SuitCard from '@/components/SuitCard.vue'

/** Длительность праздничной анимации карт — совпадает с `--animate-duration` в стилях */
const CELEBRATE_MS = 800
/** Длительность исчезновения карт — совпадает с `--animate-duration` в стилях */
const EXIT_MS = 500

const { id } = defineProps<{ id: string }>()

const router = useRouter()

const puzzle = computed(() => puzzles.find((item) => item.id === id))

// Фон подставляется из данных загадки, а не из стилей компонента
const backgroundStyle = computed(() => {
  const current = puzzle.value
  if (!current) return undefined
  return {
    // Слой затемнения сильный: карты должны читаться на любой картинке
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.86)), url(${current.background})`,
  }
})

// Комбинация игрока хранится индексами в SUITS: переключение не зависит от набора мастей
const picked = ref<number[]>([])

/**
 * Фаза победы: карты сначала радуются, затем исчезают, и только потом
 * происходит переход. Пока фаза не `idle`, карты не реагируют на клики.
 */
const phase = ref<'idle' | 'celebrate' | 'exit'>('idle')

const cardsClass = computed(() => {
  if (phase.value === 'celebrate') return 'animated tada'
  if (phase.value === 'exit') return 'animated zoomOut'
  return ''
})

let timers: ReturnType<typeof setTimeout>[] = []

function clearTimers() {
  timers.forEach((timer) => clearTimeout(timer))
  timers = []
}

onUnmounted(clearTimers)

function resetCombination() {
  clearTimers()
  phase.value = 'idle'
  picked.value = puzzle.value ? puzzle.value.solution.map(() => 0) : []
}

// Смена загадки без пересоздания компонента не должна оставлять старую комбинацию
watch(() => id, resetCombination, { immediate: true })

const cards = computed(() => picked.value.map((index) => SUITS[index] ?? SUITS[0]))

function isSolved(): boolean {
  const current = puzzle.value
  if (!current) return false
  return cards.value.every((suit, index) => suit === current.solution[index])
}

/** Показывает победу и уводит на экран выбора после окончания анимаций */
function celebrateAndLeave(nextId: string) {
  phase.value = 'celebrate'
  timers.push(
    setTimeout(() => {
      phase.value = 'exit'
      timers.push(
        setTimeout(() => {
          router.push({ name: 'select', params: { id: nextId } })
        }, EXIT_MS),
      )
    }, CELEBRATE_MS),
  )
}

function cycleSuit(index: number) {
  // Во время анимации победы ввод заблокирован, чтобы не сбить переход
  if (phase.value !== 'idle') return

  const current = picked.value[index]
  if (current === undefined) return
  picked.value[index] = (current + 1) % SUITS.length

  // Кнопки проверки нет: верная комбинация сразу запускает победную анимацию
  const currentPuzzle = puzzle.value
  if (currentPuzzle && currentPuzzle.next.length > 0 && isSolved()) {
    celebrateAndLeave(currentPuzzle.id)
  }
}
</script>

<template>
  <div class="puzzle" :style="backgroundStyle">
    <div v-if="puzzle" class="puzzle__cards" :class="cardsClass">
      <SuitCard
        v-for="(suit, index) in cards"
        :key="index"
        :suit="suit"
        @press="cycleSuit(index)"
      />
    </div>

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

  &__cards
    display: flex
    justify-content: center
    gap: clamp(8px, 2vw, 16px)

    // Длительности синхронизированы с CELEBRATE_MS и EXIT_MS в скрипте
    &.animated.tada
      --animate-duration: 0.8s

    &.animated.zoomOut
      --animate-duration: 0.5s

  &__screen
    max-width: 480px
</style>
