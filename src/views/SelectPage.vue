<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { puzzles } from '@/data/puzzles'
import { stagePuzzleIds } from '@/data/stages'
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

// Финал — когда разгаданы все загадки всех этапов
const isFinal = computed(() => progress.allSolved)

// Фон — первой реализованной загадки этапа, иначе фон первой загадки игры
const backgroundStyle = computed(() => {
  const first = stageLocks.value
    .map((lock) => puzzles.find((item) => item.id === lock.id))
    .find((item) => item !== undefined)
  const background = first?.background ?? puzzles[0]?.background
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
    <a-result
      v-if="isFinal"
      class="select__final"
      status="success"
      title="Все загадки разгаданы!"
      sub-title="Вы прошли игру."
    >
      <template #extra>
        <router-link to="/">
          <a-button type="primary">Вернуться к замку</a-button>
        </router-link>
      </template>
    </a-result>

    <template v-else>
      <LockButton
        v-for="lock in stageLocks"
        :key="lock.id"
        :label="lock.label"
        :disabled="lock.disabled"
        @press="openPuzzle(lock.id)"
      />
    </template>
  </div>
</template>

<style scoped lang="sass">
.select
  min-height: 100vh
  display: flex
  align-items: center
  justify-content: center
  flex-wrap: wrap
  gap: 24px
  padding: 24px
  background-position: center
  background-size: cover
  background-repeat: no-repeat

  &__final
    max-width: 480px
</style>
