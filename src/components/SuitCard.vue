<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Suit } from '@/data/puzzles'

const { suit } = defineProps<{ suit: Suit }>()
const emit = defineEmits<{ press: [] }>()

const GLYPHS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
}

const NAMES: Record<Suit, string> = {
  spades: 'пики',
  hearts: 'червы',
  diamonds: 'бубны',
  clubs: 'трефы',
}

const glyph = computed(() => GLYPHS[suit])
const isRed = computed(() => suit === 'hearts' || suit === 'diamonds')
// Подпись для скринридера: озвучивает текущую масть, которую видит зрячий игрок
const label = computed(() => `Масть: ${NAMES[suit]}. Нажмите, чтобы сменить масть`)

// Смена key пересоздаёт узел глифа — это перезапускает CSS-анимацию с начала
const animationKey = ref(0)
// При первом показе страницы анимация не нужна, только на нажатия
const hasInteracted = ref(false)

function handleClick() {
  hasInteracted.value = true
  animationKey.value += 1
  emit('press')
}
</script>

<template>
  <button
    class="suit-card"
    :class="isRed ? 'suit-card--red' : 'suit-card--black'"
    type="button"
    :aria-label="label"
    @click="handleClick"
  >
    <span
      :key="animationKey"
      class="suit-card__glyph"
      :class="hasInteracted ? 'animated flip' : ''"
      aria-hidden="true"
      >{{ glyph }}</span
    >
  </button>
</template>

<style scoped lang="sass">
.suit-card
  display: flex
  align-items: center
  justify-content: center
  width: clamp(80px, 20vw, 120px)
  // Пропорции игральной карты
  aspect-ratio: 2 / 3
  padding: 0
  border: 1px solid rgba(0, 0, 0, 0.15)
  border-radius: 12px
  // Светлая карта контрастирует с тёмной темой и читается на любом фоне
  background: #f7f3ea
  cursor: pointer
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.45)
  transition: transform 0.15s ease, box-shadow 0.15s ease

  &:hover
    transform: translateY(-6px)
    box-shadow: 0 18px 32px rgba(0, 0, 0, 0.55)

  &:focus-visible
    outline: 2px solid $purple-500
    outline-offset: 4px

  &__glyph
    // Переворот работает через transform, а он не применяется к inline-элементам
    display: block
    // Короткий переворот, чтобы не мешать быстрым кликам подряд
    --animate-duration: 0.5s
    font-family: Georgia, 'Times New Roman', serif
    font-size: clamp(44px, 10vw, 64px)
    line-height: 1

  &--black &__glyph
    color: #1a1a1a

  &--red &__glyph
    color: $red-600
</style>
