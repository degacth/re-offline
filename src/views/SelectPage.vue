<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { puzzles } from '@/data/puzzles'
import { useProgressStore } from '@/stores/progress'
import LockButton from '@/components/LockButton.vue'

const { id } = defineProps<{ id: string }>()

const router = useRouter()
const progress = useProgressStore()

const currentPuzzle = computed(() => puzzles.find((item) => item.id === id))

// Замки — все открытые загадки, включая решённые: они видны, но неактивны
// При прямом заходе на /select/:id без прогресса показываем то, что открывает эта загадка
const nextPuzzles = computed(() => {
  const ids = new Set(progress.unlocked.map((p) => p.id))
  for (const nextId of currentPuzzle.value?.next ?? []) ids.add(nextId)
  return puzzles.filter((p) => ids.has(p.id))
})

// Финал — когда разгаданы все загадки, а не когда у текущей пуст `next`
const isFinal = computed(() => progress.allSolved)

const backgroundStyle = computed(() => {
  const current = currentPuzzle.value
  if (!current) return undefined
  return {
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.8)), url(${current.background})`,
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
        v-for="item in nextPuzzles"
        :key="item.id"
        :label="progress.isSolved(item.id) ? `Загадка ${item.id} разгадана` : `Открыть загадку ${item.id}`"
        :disabled="progress.isSolved(item.id)"
        @press="openPuzzle(item.id)"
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
