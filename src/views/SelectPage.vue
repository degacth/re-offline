<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { puzzles } from '@/data/puzzles'
import LockButton from '@/components/LockButton.vue'

const { id } = defineProps<{ id: string }>()

const router = useRouter()

const solvedPuzzle = computed(() => puzzles.find((item) => item.id === id))

// Замки строятся из конфигурации: какие загадки открылись после решения
const nextPuzzles = computed(() => {
  const next = solvedPuzzle.value?.next ?? []
  return next
    .map((nextId) => puzzles.find((item) => item.id === nextId))
    .filter((item) => item !== undefined)
})

const backgroundStyle = computed(() => {
  const current = solvedPuzzle.value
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
    <LockButton
      v-for="item in nextPuzzles"
      :key="item.id"
      :label="`Открыть загадку ${item.id}`"
      @press="openPuzzle(item.id)"
    />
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
</style>
