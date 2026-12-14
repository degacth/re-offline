<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { CloseOutlined } from '@ant-design/icons-vue'
import { rulesScreen } from '@/data/rules'

const router = useRouter()

// Свой затемняющий слой: текст правил должен читаться на любом фоне
const backgroundStyle = computed(() => ({
  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.85)), url(${rulesScreen.background})`,
}))

/** Закрыть правила и вернуться на предыдущий экран */
function closeRules() {
  router.back()
}
</script>

<template>
  <div class="rules" :style="backgroundStyle">
    <button
      class="rules__close"
      type="button"
      aria-label="Закрыть правила и вернуться назад"
      @click="closeRules"
    >
      <CloseOutlined />
    </button>

    <article class="rules__content">
      <h1 class="rules__title">{{ rulesScreen.title }}</h1>

      <section
        v-for="(section, index) in rulesScreen.sections"
        :key="index"
        class="rules__section"
      >
        <h2 v-if="section.heading" class="rules__heading">{{ section.heading }}</h2>
        <p v-if="section.text" class="rules__text">{{ section.text }}</p>

        <figure v-if="section.image" class="rules__figure">
          <img class="rules__image" :src="section.image.src" :alt="section.image.alt ?? ''" />
          <figcaption v-if="section.image.alt" class="rules__caption">
            {{ section.image.alt }}
          </figcaption>
        </figure>

        <a
          v-if="section.link"
          class="rules__link"
          :href="section.link.href"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ section.link.label }}
        </a>
      </section>
    </article>
  </div>
</template>

<style scoped lang="sass">
.rules
  position: relative
  min-height: 100vh
  display: flex
  justify-content: center
  padding: 24px
  background-position: center
  background-size: cover
  background-repeat: no-repeat

  // Крестик закрытия — тот же, что на странице загадки
  &__close
    +close-button

  &__content
    width: min(1100px, 100%)
    padding: clamp(24px, 4vw, 64px) 0
    display: flex
    flex-direction: column
    gap: clamp(20px, 3vh, 36px)

  &__title
    margin: 0 0 clamp(8px, 2vh, 24px)
    font-family: 'Greengoth', Georgia, 'Times New Roman', serif
    font-size: clamp(32px, 4.7vw, 64px)
    font-weight: 400
    line-height: 1
    letter-spacing: 0.08em
    text-align: center
    color: $red-500
    // Свечение в тон заголовкам главной и финала
    text-shadow: 0 0 24px rgba(211, 0, 0, 0.6), 0 2px 6px rgba(0, 0, 0, 0.85)

  &__heading
    margin: 0 0 8px
    font-family: 'Greengoth', Georgia, serif
    font-size: clamp(18px, 1.5vw, 27px)
    font-weight: 400
    line-height: 1.2
    color: $red-500

  // Текст раздела — тот же блок, что подсказки, но мельче примерно в 1.5 раза
  &__text
    +hint-block
    font-size: clamp(21px, 1.47vw, 29px)

  &__section
    display: flex
    flex-direction: column
    gap: 16px

  // Картинка не растягивается на всю ширину: схема должна читаться целиком
  &__figure
    margin: 0
    display: flex
    flex-direction: column
    align-items: flex-start
    gap: 8px

  &__image
    max-width: min(680px, 100%)
    max-height: 60vh
    border: 1px solid rgba(255, 255, 255, 0.2)
    border-radius: 4px
    object-fit: contain

  &__caption
    color: rgba(255, 255, 255, 0.6)
    font-size: 16px
    line-height: 1.3

  // Ссылка на файл — та же кнопка, что на финальном экране
  &__link
    align-self: flex-start
    display: inline-flex
    align-items: center
    justify-content: center
    padding: 10px 28px
    border: 2px solid $red-500
    border-radius: 8px
    background: rgba($red-900, 0.65)
    color: #ffffff
    font-family: 'Greengoth', Georgia, 'Times New Roman', serif
    font-size: clamp(18px, 1.2vw, 24px)
    line-height: 1
    letter-spacing: 0.06em
    text-decoration: none
    cursor: pointer
    box-shadow: 0 0 24px rgba(211, 0, 0, 0.35)
    transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease

    &:hover
      background: $red-700
      transform: translateY(-2px)
      box-shadow: 0 0 36px rgba(211, 0, 0, 0.6)

    &:focus-visible
      outline: 2px solid $purple-500
      outline-offset: 4px
</style>
