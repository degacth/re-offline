<script setup lang="ts">
import { theme } from 'ant-design-vue'

// Форсированно тёмная тема: darkAlgorithm задан явно и не зависит от системных настроек
const themeConfig = {
  algorithm: theme.darkAlgorithm,
}
</script>

<template>
  <a-config-provider :theme="themeConfig">
    <h1>You did it!</h1>
    <p>
      Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
      documentation
    </p>
  </a-config-provider>
</template>

<style scoped lang="sass"></style>
