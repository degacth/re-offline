<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import type { WordPuzzleConfig } from '@/data/puzzles'
import { useVictoryTransition } from '@/composables/useVictoryTransition'
import { formatHint } from '@/utils/hint'

const { puzzle } = defineProps<{ puzzle: WordPuzzleConfig }>()
const emit = defineEmits<{ solved: [] }>()

const { animationClass, isBusy, celebrate, reset: resetVictory } = useVictoryTransition(() =>
  emit('solved'),
)

// Ответ набирается с клавиатуры: по элементу на букву, пустая строка — пустой блок
const letters = ref<string[]>([])
// Индекс блока, в который попадёт следующая нажатая буква
const position = ref(0)

function clearWord() {
  letters.value = puzzle.solution.split('').map(() => '')
  position.value = 0
}

function resetWord() {
  resetVictory()
  clearWord()
}

// Смена загадки без пересоздания компонента не должна оставлять старое слово
watch(() => puzzle.id, resetWord, { immediate: true })

const hintText = computed(() => formatHint(puzzle.hint))

function handleKeydown(event: KeyboardEvent) {
  // Во время победной анимации ввод заблокирован, чтобы не сбить переход
  if (isBusy.value) return

  const { key } = event

  if (key === 'Backspace') {
    // Откат последнего символа, чтобы игрок мог исправиться
    position.value = Math.max(0, position.value - 1)
    const current = letters.value[position.value]
    if (current !== undefined) letters.value[position.value] = ''
    return
  }

  // Реагируем только на печатаемые символы — буквы любой раскладки
  if (key.length !== 1 || !/\p{L}/u.test(key)) return

  const index = position.value
  const slot = letters.value[index]
  if (slot === undefined) return

  letters.value[index] = key.toUpperCase()

  // Последняя буква закрыла слово: проверяем ответ
  if (index === letters.value.length - 1) {
    if (letters.value.join('') === puzzle.solution) {
      celebrate()
    } else {
      // Слово неверно — следующий ввод начинается с первого блока, старые буквы затираются
      clearWord()
    }
    return
  }

  position.value = index + 1
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div class="word-puzzle">
    <p class="word-puzzle__question">{{ puzzle.question }}</p>

    <div class="word-puzzle__slots" :class="animationClass">
      <div
        v-for="(letter, index) in letters"
        :key="index"
        class="word-puzzle__slot"
        :class="{
          'word-puzzle__slot--filled': letter,
          'word-puzzle__slot--active': index === position && !isBusy,
        }"
        :aria-label="`Блок ${index + 1}: ${letter || 'пусто'}`"
      >
        {{ letter }}
      </div>
    </div>

    <p v-if="puzzle.hint" class="word-puzzle__hint">{{ hintText }}</p>
  </div>
</template>

<style scoped lang="sass">
.word-puzzle
  display: flex
  flex-direction: column
  align-items: center
  gap: clamp(24px, 4vw, 48px)
  width: 100%

  // Условие загадки — крупный акцентный текст над блоками
  &__question
    max-width: 1100px
    margin: 0
    font-family: 'Greengoth', Georgia, serif
    font-size: clamp(36px, 3vw, 60px)
    line-height: 1.2
    text-align: center
    color: $red-500
    text-shadow: 0 0 24px rgba(211, 0, 0, 0.45), 0 2px 6px rgba(0, 0, 0, 0.85)

  &__slots
    display: flex
    justify-content: center
    gap: clamp(8px, 1.5vw, 16px)

    // Длительности синхронизированы с CELEBRATE_MS и EXIT_MS в useVictoryTransition
    &.animated.tada
      --animate-duration: 0.8s

    &.animated.zoomOut
      --animate-duration: 0.5s

  &__slot
    display: flex
    align-items: center
    justify-content: center
    width: clamp(56px, 7vw, 88px)
    height: clamp(56px, 7vw, 88px)
    border: 1px solid rgba(255, 255, 255, 0.18)
    border-radius: 8px
    background: rgba(0, 0, 0, 0.55)
    color: $text-primary
    font-family: Georgia, 'Times New Roman', serif
    font-size: clamp(32px, 4vw, 52px)
    font-weight: 700
    line-height: 1
    transition: border-color 0.15s ease, background-color 0.15s ease

    // Подсветка блока, в который попадёт следующая буква
    &--active
      border-color: $red-500
      box-shadow: 0 0 16px rgba(211, 0, 0, 0.35)

    &--filled
      background: $red-800

  // Подсказка под блоками — стиль общий, задан миксином
  &__hint
    +hint-block
</style>
