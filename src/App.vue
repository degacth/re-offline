<script setup lang="ts">
import { theme } from 'ant-design-vue'

// Форсированно тёмная тема: darkAlgorithm задан явно и не зависит от системных настроек
const themeConfig = {
  algorithm: theme.darkAlgorithm,
}
</script>

<template>
  <a-config-provider :theme="themeConfig">
    <router-view />
  </a-config-provider>
</template>
