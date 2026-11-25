<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { puzzles } from '@/data/puzzles'

const { id } = defineProps<{ id: string }>()

const puzzle = computed(() => puzzles.find((item) => item.id === id))

// Фон подставляется из данных загадки, а не из стилей компонента
const backgroundStyle = computed(() => {
  const current = puzzle.value
  if (!current) return undefined
  return {
    // Слой затемнения сильный: текст формы должен читаться на любой картинке
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.86)), url(${current.background})`,
  }
})

const answer = ref('')
const solved = ref(false)
const wrong = ref(false)

/** Ответ сравнивается нечувствительно к регистру и лишним пробелам */
function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

function checkAnswer() {
  const current = puzzle.value
  if (!current || !answer.value.trim()) return
  solved.value = normalize(answer.value) === normalize(current.answer)
  wrong.value = !solved.value
}

// Смена загадки без пересоздания компонента не должна оставлять старый ответ
watch(() => id, () => {
  answer.value = ''
  solved.value = false
  wrong.value = false
})
</script>

<template>
  <div class="puzzle" :style="backgroundStyle">
    <a-card v-if="puzzle" class="puzzle__card" title="Загадка">
      <p class="puzzle__question">{{ puzzle.question }}</p>

      <a-form layout="vertical" @submit.prevent="checkAnswer">
        <a-form-item label="Ваш ответ">
          <a-input v-model:value="answer" size="large" placeholder="Введите ответ" />
        </a-form-item>
        <a-button type="primary" size="large" block html-type="submit">Проверить</a-button>
      </a-form>

      <a-alert v-if="solved" class="puzzle__result" type="success" show-icon message="Верно!" />
      <a-alert
        v-else-if="wrong"
        class="puzzle__result"
        type="error"
        show-icon
        message="Неверно. Попробуйте ещё раз"
      />
    </a-card>

    <a-result
      v-else
      class="puzzle__missing"
      status="404"
      title="Загадка не найдена"
      sub-title="Такой загадки ещё нет в игре."
    >
      <template #extra>
        <router-link to="/">
          <a-button type="primary">Вернуться к замку</a-button>
        </router-link>
      </template>
    </a-result>
  </div>
</template>

<style scoped lang="sass">
.puzzle
  min-height: 100vh
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  gap: 16px
  padding: 24px
  background-position: center
  background-size: cover
  background-repeat: no-repeat

  &__card
    width: 100%
    max-width: 480px

  &__question
    margin-bottom: 24px
    font-size: 18px
    line-height: 1.6

  &__result
    margin-top: 16px

  &__missing
    max-width: 480px
</style>
