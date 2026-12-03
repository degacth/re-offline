<script setup lang="ts">
import { computed } from 'vue'
import { finishScreen } from '@/data/finish'

// Фон берётся из конфига — правка finish.ts меняет и картинку, и тексты
const backgroundStyle = computed(() => ({
  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.75)), url(${finishScreen.background})`,
}))
</script>

<template>
  <div class="finish" :style="backgroundStyle">
    <h1 class="finish__title">{{ finishScreen.title }}</h1>
    <p class="finish__text">{{ finishScreen.text }}</p>
    <router-link to="/">
      <a-button type="primary" size="large">
        {{ finishScreen.buttonLabel }}
      </a-button>
    </router-link>
  </div>
</template>

<style scoped lang="sass">
.finish
  min-height: 100vh
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  gap: clamp(20px, 4vh, 48px)
  padding: 24px
  background-position: center
  background-size: cover
  background-repeat: no-repeat

  &__title
    margin: 0
    font-family: 'Greengoth', Georgia, 'Times New Roman', serif
    font-size: clamp(48px, 10vw, 96px)
    font-weight: 400
    line-height: 1
    letter-spacing: 0.08em
    text-align: center
    color: $red-500
    // Свечение в тон заголовку главной: финал — часть той же атмосферы
    text-shadow: 0 0 24px rgba(211, 0, 0, 0.6), 0 2px 6px rgba(0, 0, 0, 0.85)

  // Поздравление — тот же текстовый блок, что и подсказки
  &__text
    +hint-block
</style>
