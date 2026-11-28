<script setup lang="ts">
import { LockOutlined } from '@ant-design/icons-vue'

const { label, disabled = false } = defineProps<{ label: string; disabled?: boolean }>()
const emit = defineEmits<{ press: [] }>()

function handleClick() {
  if (disabled) return
  emit('press')
}
</script>

<template>
  <button
    class="lock"
    :class="{ 'lock--disabled': disabled }"
    type="button"
    :aria-label="label"
    :disabled="disabled"
    @click="handleClick"
  >
    <LockOutlined
      class="lock__icon"
      :class="disabled ? '' : 'animated pulse infinite'"
      aria-hidden="true"
    />
  </button>
</template>

<style scoped lang="sass">
.lock
  display: flex
  align-items: center
  justify-content: center
  margin: 0
  padding: 16px 24px
  border: 0
  border-radius: 24px
  background: transparent
  cursor: pointer
  transition: transform 0.2s ease

  &:hover
    transform: scale(1.06)

  &:focus-visible
    outline: 2px solid $purple-500
    outline-offset: 8px

  // Решённая загадка: замок гаснет и больше не реагирует на наведение
  &--disabled
    cursor: default

    &:hover
      transform: none

    .lock__icon
      color: rgba(255, 255, 255, 0.25)
      filter: none

  &__icon
    // Один цикл пульсации — 2 секунды (переменная из animate.css)
    --animate-duration: 2s
    font-size: clamp(80px, 18vw, 160px)
    color: $red-500
    // Свечение в тон замка, чтобы он не терялся на тёмном фоне
    filter: drop-shadow(0 0 32px rgba(211, 0, 0, 0.55))
</style>
