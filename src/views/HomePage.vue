<script setup lang="ts">
import { useRouter } from 'vue-router'
import { puzzles } from '@/data/puzzles'
import { playSound } from '@/composables/useSound'
import LockButton from '@/components/LockButton.vue'

/** Голос с заглавного экрана — играет при входе в игру */
const TITLE_SOUND = '/sounds/resident-evil-1-game-cube-title-voice-intro-resident-evil-biohazard.mp3'

const router = useRouter()
const firstPuzzle = puzzles[0]

function startGame() {
  if (!firstPuzzle) return
  playSound(TITLE_SOUND)
  router.push({ name: 'puzzle', params: { id: firstPuzzle.id } })
}
</script>

<template>
  <div class="home">
    <h1 class="home__title">RESIDENT EVIL</h1>
    <LockButton label="Начать игру — открыть первую загадку" @press="startGame" />
  </div>
</template>

<style scoped lang="sass">
.home
  min-height: 100vh
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  gap: clamp(16px, 4vw, 40px)
  padding: 24px
  // Затемняющий слой: заголовок и замок читаются на любом фоне.
  // У главной страницы свой кадр, не совпадающий с фонами загадок.
  background-image: linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.75)), url('/backgrounds/re10.jpg')
  background-position: center
  background-size: cover
  background-repeat: no-repeat

  &__title
    margin: 0
    font-family: 'Greengoth', Georgia, 'Times New Roman', serif
    font-size: clamp(64px, 14vw, 144px)
    font-weight: 400
    line-height: 1
    letter-spacing: 0.08em
    text-align: center
    color: $red-500
    // Свечение в тон замку + тень для читаемости на светлых участках фото
    text-shadow: 0 0 24px rgba(211, 0, 0, 0.6), 0 2px 6px rgba(0, 0, 0, 0.85)
</style>
