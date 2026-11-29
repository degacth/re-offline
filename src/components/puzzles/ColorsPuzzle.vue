<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ROMAN, SQUARE_COLORS } from '@/data/puzzles'
import type { ColorsPuzzleConfig, SquareColor } from '@/data/puzzles'
import { useVictoryTransition } from '@/composables/useVictoryTransition'
import { formatHint } from '@/utils/hint'

const { puzzle } = defineProps<{ puzzle: ColorsPuzzleConfig }>()
const emit = defineEmits<{ solved: [] }>()

const { animationClass, isBusy, celebrate, reset: resetVictory } = useVictoryTransition(() =>
  emit('solved'),
)

const COLOR_NAMES: Record<SquareColor, string> = {
  red: 'красный',
  green: 'зелёный',
  blue: 'синий',
  yellow: 'жёлтый',
}

// Индекс в ROMAN для каждого квадрата; 0 = I
const picked = ref<number[]>([])

function resetDigits() {
  resetVictory()
  picked.value = puzzle.solution.map(() => 0)
}

// Смена загадки без пересоздания компонента не должна оставлять старые цифры
watch(() => puzzle.id, resetDigits, { immediate: true })

const hintText = computed(() => formatHint(puzzle.hint))

function isSolved(): boolean {
  return picked.value.every((value, index) => value === puzzle.solution[index])
}

function cellLabel(index: number): string {
  const color = SQUARE_COLORS[index]
  const name = color ? COLOR_NAMES[color] : 'квадрат'
  const digit = ROMAN[picked.value[index] ?? 0]
  return `${name} квадрат: ${digit}. Нажмите, чтобы сменить цифру`
}

function cycleDigit(index: number) {
  // Во время победной анимации ввод заблокирован, чтобы не сбить переход
  if (isBusy.value) return

  const current = picked.value[index]
  if (current === undefined) return
  picked.value[index] = (current + 1) % ROMAN.length

  // Кнопки проверки нет: верные цифры сразу запускают победную анимацию
  if (isSolved()) celebrate()
}
</script>

<template>
  <div class="colors-puzzle">
    <p v-if="puzzle.hint" class="colors-puzzle__hint">{{ hintText }}</p>

    <div class="colors-puzzle__board" :class="animationClass">
      <button
        v-for="(color, index) in SQUARE_COLORS"
        :key="color"
        class="colors-puzzle__square"
        :class="`colors-puzzle__square--${color}`"
        type="button"
        :aria-label="cellLabel(index)"
        @click="cycleDigit(index)"
      >
        <span class="colors-puzzle__digit">
          {{ ROMAN[picked[index] ?? 0] }}
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped lang="sass">
.colors-puzzle
  display: flex
  align-items: center
  justify-content: center
  gap: clamp(24px, 4vw, 48px)
  width: 100%

  // Подсказка слева от поля — стиль общий, задан миксином.
  // Подсказка занимает левую половину, поле — правую, но на 20% меньше
  // (40% вместо 50%) и по центру своей половины.
  &__hint
    +hint-block
    flex: 0 0 50%
    max-width: none

  &__board
    display: grid
    flex: 0 0 40%
    min-width: 0
    max-width: 50%
    margin: 0 auto
    grid-template-columns: repeat(2, 1fr)
    gap: clamp(6px, 1.5vw, 12px)

    // Длительности синхронизированы с CELEBRATE_MS и EXIT_MS в useVictoryTransition
    &.animated.tada
      --animate-duration: 0.8s

    &.animated.zoomOut
      --animate-duration: 0.5s

  &__square
    display: flex
    align-items: center
    justify-content: center
    aspect-ratio: 1
    padding: 0
    border: 0
    border-radius: 12px
    cursor: pointer
    transition: transform 0.15s ease, filter 0.15s ease
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25), 0 10px 20px rgba(0, 0, 0, 0.4)

    &:hover
      transform: scale(1.04)
      filter: brightness(1.1)

    &:focus-visible
      outline: 3px solid #ffffff
      outline-offset: 3px

    &--red
      background: $red-500

    &--green
      background: $green-500

    &--blue
      background: $blue-500

    &--yellow
      background: $yellow-500

  &__digit
    // Тёмный шрифт читается на всех четырёх цветах
    color: #141414
    font-family: Georgia, 'Times New Roman', serif
    font-size: clamp(32px, 8vw, 56px)
    font-weight: 700
    line-height: 1
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.35)
</style>
