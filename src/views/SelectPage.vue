<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { puzzles } from '@/data/puzzles'
import { stagePuzzleIds, selectHints, selectBackgrounds } from '@/data/stages'
import { useProgressStore } from '@/stores/progress'
import LockButton from '@/components/LockButton.vue'

/** Номер этапа, замки которого показываем: /select/1 → второй этап загадок */
const { id } = defineProps<{ id: string }>()

const router = useRouter()
const progress = useProgressStore()

const stageNumber = computed(() => Number(id))

// /select/:n показывает загадки следующего этапа, то есть stages[n]
const stageLocks = computed(() =>
  stagePuzzleIds(stageNumber.value + 1).map((puzzleId) => {
    const puzzle = puzzles.find((item) => item.id === puzzleId)
    const solved = progress.isSolved(puzzleId)
    return {
      id: puzzleId,
      // Замок недоступен, если загадка решена или её ещё не сделали
      disabled: solved || !puzzle,
      label: !puzzle
        ? `Загадка ${puzzleId} ещё не готова`
        : solved
          ? `Загадка ${puzzleId} разгадана`
          : `Открыть загадку ${puzzleId}`,
    }
  }),
)

// Игра уже пройдена — на экране выбора делать нечего, ведём на финал.
// Отдельно обрабатывает прямой заход по адресу /select/:n.
watch(
  () => progress.gameFinished,
  (finished) => {
    if (finished) router.replace({ name: 'finish' })
  },
  { immediate: true },
)

// Подсказки сверху и снизу от замков — задаются для каждого экрана отдельно
const hints = computed(() => selectHints[stageNumber.value] ?? {})

// Фон — свой кадр у каждого экрана выбора; запасной вариант — фон первой загадки
const backgroundStyle = computed(() => {
  const background = selectBackgrounds[stageNumber.value] ?? puzzles[0]?.background
  if (!background) return undefined
  return {
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.8)), url(${background})`,
  }
})

function openPuzzle(puzzleId: string) {
  router.push({ name: 'puzzle', params: { id: puzzleId } })
}
</script>

<template>
  <div class="select" :style="backgroundStyle">
    <div class="select__content">
      <p v-if="hints.top" class="select__hint select__hint--top">{{ hints.top }}</p>

      <div class="select__locks">
        <LockButton
          v-for="lock in stageLocks"
          :key="lock.id"
          :label="lock.label"
          :disabled="lock.disabled"
          @press="openPuzzle(lock.id)"
        />
      </div>

      <p v-if="hints.bottom" class="select__hint select__hint--bottom">{{ hints.bottom }}</p>
    </div>
  </div>
</template>

<style scoped lang="sass">
.select
  min-height: 100vh
  display: flex
  align-items: center
  justify-content: center
  padding: 24px
  background-position: center
  background-size: cover
  background-repeat: no-repeat

  &__content
    display: flex
    flex-direction: column
    align-items: center
    gap: clamp(24px, 4vh, 48px)

  &__locks
    display: flex
    flex-wrap: wrap
    justify-content: center
    gap: 24px

  // Подсказки над и под замками — стиль общий, задан миксином
  &__hint
    +hint-block
</style>
