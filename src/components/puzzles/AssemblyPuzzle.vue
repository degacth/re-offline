<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { AssemblyPuzzleConfig, AssemblyPiece } from '@/data/puzzles'
import { useVictoryTransition } from '@/composables/useVictoryTransition'
import { formatHint } from '@/utils/hint'

const { puzzle } = defineProps<{ puzzle: AssemblyPuzzleConfig }>()
const emit = defineEmits<{ solved: [] }>()

const { animationClass, isBusy, celebrate, reset: resetVictory } = useVictoryTransition(() =>
  emit('solved'),
)

// Символы, которые игрок уже положил в область рисунка
const picked = ref<string[]>([])

function resetPicked() {
  resetVictory()
  picked.value = []
}

// Смена загадки без пересоздания компонента не должна оставлять старый рисунок
watch(() => puzzle.id, resetPicked, { immediate: true })

const hintText = computed(() => formatHint(puzzle.hint))

// Порядок выбора не важен: сравниваем наборы символов
const solutionSymbols = computed(
  () => new Set(puzzle.pieces.filter((piece) => piece.correct).map((piece) => piece.symbol)),
)

/** Где и какого размера рисуется символ: позиции заданы и для верных, и для лишних */
const layout = computed(() => new Map(puzzle.pieces.map((piece) => [piece.symbol, piece])))

/**
 * Символы разложены по кругу вокруг области рисунка.
 * Позиции в процентах: первый сверху, дальше по часовой стрелке.
 */
const ringPositions = computed(() =>
  puzzle.pieces.map((_, index) => {
    const angle = (index / puzzle.pieces.length) * 2 * Math.PI - Math.PI / 2
    return {
      x: 50 + 44 * Math.cos(angle),
      y: 50 + 44 * Math.sin(angle),
    }
  }),
)

function ringStyle(index: number) {
  const position = ringPositions.value[index]
  if (!position) return undefined
  return { left: `${position.x}%`, top: `${position.y}%` }
}

/** Фрагмент без своей позиции кладётся в центр базовым размером */
const DEFAULT_PIECE = { x: 50, y: 50, scale: 1 }

/** Позиция и размер фрагмента: поле `symbol` для отрисовки не нужно */
type PiecePlacement = Pick<AssemblyPiece, 'x' | 'y' | 'scale'>

function pieceStyle(piece: PiecePlacement) {
  return {
    left: `${piece.x}%`,
    top: `${piece.y}%`,
    // em считает от font-size области рисунка — scale в конфигурации читается как множитель
    fontSize: `${piece.scale}em`,
  }
}

function isSolved(): boolean {
  if (picked.value.length !== solutionSymbols.value.size) return false
  return picked.value.every((symbol) => solutionSymbols.value.has(symbol))
}

function toggle(symbol: string) {
  // Во время победной анимации ввод заблокирован, чтобы не сбить переход
  if (isBusy.value) return

  const index = picked.value.indexOf(symbol)
  if (index === -1) picked.value.push(symbol)
  else picked.value.splice(index, 1)

  // Кнопки проверки нет: собранный рисунок сразу запускает победную анимацию
  if (isSolved()) celebrate()
}
</script>

<template>
  <div class="assembly-puzzle">
    <div class="assembly-puzzle__field">
      <!-- Символы разложены вокруг области рисунка -->
      <button
        v-for="(piece, index) in puzzle.pieces"
        :key="piece.symbol"
        class="assembly-puzzle__symbol"
        :class="{ 'assembly-puzzle__symbol--picked': picked.includes(piece.symbol) }"
        type="button"
        :style="ringStyle(index)"
        :aria-label="`Символ ${piece.symbol}`"
        :aria-pressed="picked.includes(piece.symbol)"
        @click="toggle(piece.symbol)"
      >
        {{ piece.symbol }}
      </button>

      <!-- Область рисунка: выбранные символы накладываются друг на друга -->
      <div class="assembly-puzzle__canvas" :class="animationClass">
        <span
          v-for="symbol in picked"
          :key="symbol"
          class="assembly-puzzle__piece"
          :style="pieceStyle(layout.get(symbol) ?? DEFAULT_PIECE)"
        >
          {{ symbol }}
        </span>
      </div>
    </div>

    <p v-if="puzzle.hint" class="assembly-puzzle__hint">{{ hintText }}</p>
  </div>
</template>

<style scoped lang="sass">
// Символьный шрифт: в нём есть геометрические фигуры и стрелки Unicode
$symbol-font: 'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', sans-serif

.assembly-puzzle
  display: flex
  flex-direction: column
  align-items: center
  gap: clamp(24px, 4vw, 48px)
  width: 100%

  // Поле: квадрат, в центре область рисунка, вокруг — символы
  &__field
    position: relative
    width: min(68vh, 620px)
    aspect-ratio: 1

  &__symbol
    position: absolute
    // Центрируем кнопку по точке на кольце
    translate: -50% -50%
    display: flex
    align-items: center
    justify-content: center
    width: clamp(48px, 6vw, 68px)
    height: clamp(48px, 6vw, 68px)
    padding: 0
    border: 1px solid rgba(255, 255, 255, 0.16)
    border-radius: 8px
    background: rgba(0, 0, 0, 0.6)
    color: $text-primary
    font-family: $symbol-font
    font-size: clamp(24px, 2.6vw, 34px)
    line-height: 1
    cursor: pointer
    user-select: none
    transition: transform 0.15s ease, opacity 0.15s ease

    &:hover
      transform: scale(1.12)

    &:focus-visible
      outline: 2px solid $purple-500
      outline-offset: 4px

    // Символ уже лежит в рисунке — приглушаем его, но не выделяем среди прочих
    &--picked
      opacity: 0.35

  &__canvas
    position: absolute
    left: 50%
    top: 50%
    translate: -50% -50%
    width: 56%
    aspect-ratio: 1
    // Базовый размер фрагментов: scale в конфигурации считается от него
    font-size: clamp(44px, 6.5vw, 84px)
    border: 1px solid rgba(255, 255, 255, 0.14)
    border-radius: 12px
    background: rgba(0, 0, 0, 0.35)

    // Длительности синхронизированы с CELEBRATE_MS и EXIT_MS в useVictoryTransition
    &.animated.tada
      --animate-duration: 0.8s

    &.animated.zoomOut
      --animate-duration: 0.5s

  &__piece
    position: absolute
    // Фрагменты центрируются по своей точке и накладываются друг на друга
    translate: -50% -50%
    font-family: $symbol-font
    line-height: 1
    color: $red-500
    text-shadow: 0 0 24px rgba(211, 0, 0, 0.5)
    user-select: none
    pointer-events: none

  // Подсказка под полем — стиль общий, задан миксином
  &__hint
    +hint-block
</style>
