<script setup lang="ts">
import { theme } from 'ant-design-vue'
import { useRulesShortcut } from '@/composables/useRulesShortcut'

// Форсированно тёмная тема: darkAlgorithm задан явно и не зависит от системных настроек
const themeConfig = {
  algorithm: theme.darkAlgorithm,
}

// Скрытый хоткей на страницу правил — работает на любом экране
useRulesShortcut()
</script>

<template>
  <a-config-provider :theme="themeConfig">
    <router-view />
  </a-config-provider>
</template>
