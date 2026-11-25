<script setup lang="ts">
import { theme } from 'ant-design-vue'

// Форсированно тёмная тема: darkAlgorithm задан явно и не зависит от системных настроек
const themeConfig = {
  algorithm: theme.darkAlgorithm,
}
</script>

<template>
  <a-config-provider :theme="themeConfig">
    <div class="home">
      <div class="home__content">
        <h1>You did it!</h1>
        <p>
          Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read
          the documentation
        </p>
      </div>
    </div>
  </a-config-provider>
</template>

<style scoped lang="sass">
.home
  min-height: 100vh
  // Затемняющий слой поверх фотографии — чтобы текст читался на любом фоне
  background-image: linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45)), url('/backgrounds/re1.jpg')
  background-position: center
  background-size: cover
  background-repeat: no-repeat
  background-attachment: fixed
  display: flex
  align-items: center
  justify-content: center
  padding: 24px

  &__content
    text-align: center
</style>
