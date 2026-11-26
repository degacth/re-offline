<script setup lang="ts">
import { useRouter } from 'vue-router'
import { puzzles } from '@/data/puzzles'
import LockButton from '@/components/LockButton.vue'

const router = useRouter()
const firstPuzzle = puzzles[0]

function startGame() {
  if (!firstPuzzle) return
  router.push({ name: 'puzzle', params: { id: firstPuzzle.id } })
}
</script>

<template>
  <div class="home">
    <LockButton label="Начать игру — открыть первую загадку" @press="startGame" />
  </div>
</template>

<style scoped lang="sass">
.home
  min-height: 100vh
  display: flex
  align-items: center
  justify-content: center
  padding: 24px
  // Затемняющий слой: замок читается на любом фоне
  background-image: linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.75)), url('/backgrounds/re1.jpg')
  background-position: center
  background-size: cover
  background-repeat: no-repeat
</style>
