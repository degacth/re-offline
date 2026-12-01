<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Liquid, TubesPuzzleConfig } from '@/data/puzzles'
import { useVictoryTransition } from '@/composables/useVictoryTransition'
import { formatHint } from '@/utils/hint'

const { puzzle } = defineProps<{ puzzle: TubesPuzzleConfig }>()
const emit = defineEmits<{ solved: [] }>()

const { animationClass, isBusy, celebrate, reset: resetVictory } = useVictoryTransition(() =>
  emit('solved'),
)

const LIQUID_NAMES: Record<Liquid, string> = {
  orange: 'оранжевый',
  green: 'зелёный',
  yellow: 'жёлтый',
  red: 'красный',
  purple: 'фиолетовый',
  cyan: 'голубой',
  lime: 'салатовый',
}

/** Цвет переменной пробирки — его выбирает игрок; null — ещё не выбран */
const chosen = ref<Liquid | null>(null)
/** Цвета, перелитые в целевую пробирку: первый элемент — нижний слой */
const poured = ref<Liquid[]>([])
/** Индексы пробирок на штативе, из которых жидкость уже вылита */
const emptied = ref<number[]>([])

/** Пробирки штатива: фиксированные из данных, последняя — с выбранным цветом */
const tubes = computed<(Liquid | null)[]>(() => [...puzzle.tubes, chosen.value ?? null])

/** Индекс пробирки, цвет которой выбирает игрок */
const variableIndex = puzzle.tubes.length

function isPoured(index: number): boolean {
  return emptied.value.includes(index)
}

function reset() {
  resetVictory()
  chosen.value = null
  poured.value = []
  emptied.value = []
}

// Смена загадки без пересоздания компонента не должна оставлять старое состояние
watch(() => puzzle.id, reset, { immediate: true })

const hintText = computed(() => formatHint(puzzle.hint))

/** Высота слоя в целевой пробирке: весь раствор делится на равные слои */
const layerHeight = computed(() => `${Math.round(100 / puzzle.solution.length)}%`)

function isSolved(): boolean {
  return (
    poured.value.length === puzzle.solution.length &&
    poured.value.every((color, index) => color === puzzle.solution[index])
  )
}

/** Клик по капле задаёт цвет переменной пробирки */
function choose(color: Liquid) {
  // Во время победной анимации ввод заблокирован; выбранную и перелитую
  // пробирку нельзя перекрасить — только сбросить всё кликом по цели
  if (isBusy.value || isPoured(variableIndex)) return
  chosen.value = color
}

/** Клик по пробирке штатива переливает её содержимое в целевую */
function pour(index: number) {
  if (isBusy.value || isPoured(index)) return

  const color = tubes.value[index] ?? null
  // Пустая пробирка без выбранного цвета не переливается
  if (!color) return

  emptied.value = [...emptied.value, index]
  poured.value = [...poured.value, color]

  // Кнопки проверки нет: верный порядок сразу запускает победную анимацию
  if (isSolved()) celebrate()
}

/** Клик по целевой пробирке возвращает жидкость обратно на штатив */
function emptyTarget() {
  if (isBusy.value || poured.value.length === 0) return
  poured.value = []
  emptied.value = []
}

function tubeLabel(index: number): string {
  const color = tubes.value[index] ?? null
  if (index === variableIndex && color === null) {
    return 'Пробирка без цвета: выберите цвет из капель под штативом'
  }
  if (color === null) return 'Пустая пробирка'
  const name = LIQUID_NAMES[color]
  return isPoured(index)
    ? `${name} пробирка пуста`
    : `${name} пробирка: нажмите, чтобы перелить в целевую`
}

const targetLabel = computed(() =>
  poured.value.length === 0
    ? 'Целевая пробирка пуста'
    : `Целевая пробирка: перелито ${poured.value.length} из ${puzzle.solution.length}. Нажмите, чтобы вернуть жидкость`,
)
</script>

<template>
  <div class="tubes-puzzle">
    <p v-if="puzzle.hint" class="tubes-puzzle__hint">{{ hintText }}</p>

    <div class="tubes-puzzle__board" :class="animationClass">
      <div class="tubes-puzzle__rack">
        <button
          v-for="(color, index) in tubes"
          :key="'tube-' + index"
          type="button"
          class="tube"
          :class="['tube--' + (color ?? 'none'), { 'tube--empty': isPoured(index) }]"
          :disabled="isBusy || isPoured(index) || color === null"
          :aria-label="tubeLabel(index)"
          @click="pour(index)"
        >
          <span class="tube__lip" />
          <span class="tube__body">
            <!-- Перелитая жидкость не исчезает мгновенно, а стекает вниз -->
            <Transition name="drain">
              <span
                v-if="color && !isPoured(index)"
                class="tube__fill"
                :class="`tube__fill--${color}`"
              />
            </Transition>
            <span v-if="color === null" class="tube__mark">?</span>
          </span>
        </button>

        <!-- Капли стоят в штативе сразу за переменной пробиркой, то есть справа от неё -->
        <div class="tubes-puzzle__dots">
          <button
            v-for="color in puzzle.choices"
            :key="'dot-' + color"
            type="button"
            class="dot"
            :class="['dot--' + color, { 'dot--active': chosen === color }]"
            :disabled="isBusy || isPoured(variableIndex)"
            :aria-label="`Выбрать ${LIQUID_NAMES[color]} цвет пробирки`"
            @click="choose(color)"
          />
        </div>
      </div>

      <!-- Целевая пробирка — внизу по центру -->
      <div class="tubes-puzzle__result">
        <button
          type="button"
          class="tube tube--target"
          :disabled="isBusy || poured.length === 0"
          :aria-label="targetLabel"
          @click="emptyTarget"
        >
          <span class="tube__lip" />
          <span class="tube__body">
            <!-- Жидкость в целевой пробирке нарастает снизу вверх и стекает назад -->
            <TransitionGroup tag="span" name="pour" class="tube__layers">
              <span
                v-for="(color, index) in poured"
                :key="'layer-' + index"
                class="tube__fill tube__fill--layer"
                :class="`tube__fill--${color}`"
                :style="{ height: layerHeight }"
              />
            </TransitionGroup>
            <span v-if="poured.length === 0" class="tube__mark">&#8595;</span>
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="sass">
// Цвет жидкости для переменной пробирки: не выбран — пунктир и знак вопроса
// Цвета жидкостей: имена ключей в кавычках, иначе Sass считает их цветами
// (purple, red, ...) и подставит в селекторы как hex — классы сломаются
$tube-liquids: ("orange": $liquid-orange, "green": $liquid-green, "yellow": $liquid-yellow, "red": $liquid-red, "purple": $liquid-purple, "cyan": $liquid-cyan, "lime": $liquid-lime)

.tubes-puzzle
  display: flex
  align-items: center
  justify-content: center
  gap: clamp(24px, 4vw, 48px)
  width: 100%

  // Подсказка слева от поля — стиль общий, задан миксином.
  &__hint
    +hint-block
    flex: 0 0 50%
    max-width: none

  &__board
    display: flex
    flex-direction: column
    align-items: center
    gap: clamp(20px, 3vw, 36px)
    flex: 0 0 40%
    min-width: 0
    margin: 0 auto

    // Длительности синхронизированы с CELEBRATE_MS и EXIT_MS в useVictoryTransition
    &.animated.tada
      --animate-duration: 0.8s

    &.animated.zoomOut
      --animate-duration: 0.5s

  &__rack
    display: flex
    align-items: flex-end
    justify-content: center
    gap: clamp(10px, 1.4vw, 22px)

  // Капли стоят в том же ряду, что и пробирки, — справа от переменной
  // и по её центру, чтобы было видно, к какой пробирке они относятся
  &__dots
    display: flex
    flex-direction: column
    align-self: center
    gap: clamp(10px, 1.4vw, 18px)

  &__result
    display: flex
    justify-content: center

.tube
  position: relative
  display: flex
  flex-direction: column
  align-items: center
  width: clamp(56px, 5vw, 76px)
  height: clamp(170px, 24vh, 240px)
  padding: 0
  border: none
  background: transparent
  cursor: pointer
  transition: transform 0.15s ease

  &:hover:not(:disabled)
    transform: translateY(-4px)

  &:disabled
    cursor: default

  &:focus-visible
    outline: 3px solid #ffffff
    outline-offset: 4px

  // Пустая (перелитая) пробирка гаснет, но остаётся на штативе
  &--empty .tube__body
    border-color: rgba(255, 255, 255, 0.3)

  // Целевая пробирка крупнее остальных — в неё собирают раствор
  &--target
    width: clamp(64px, 6vw, 88px)
    height: clamp(180px, 25vh, 250px)

    .tube__body
      border-color: rgba(255, 255, 255, 0.85)
      border-width: 4px

  &__lip
    width: 100%
    height: 12px
    border: 3px solid rgba(255, 255, 255, 0.75)
    border-radius: 6px
    background: rgba(255, 255, 255, 0.14)
    z-index: 1

  &__body
    position: relative
    flex: 1
    width: calc(100% - 10px)
    margin-top: 2px
    border: 3px solid rgba(255, 255, 255, 0.75)
    border-top: none
    border-radius: 0 0 46% 46% / 0 0 22% 22%
    // Блик на стекле: диагональная светлая полоса
    background: linear-gradient(100deg, rgba(255, 255, 255, 0.04) 20%, rgba(255, 255, 255, 0.2) 30%, rgba(255, 255, 255, 0.04) 42%)
    overflow: hidden

  &__fill
    position: absolute
    left: 0
    right: 0
    bottom: 0
    height: 25%
    box-shadow: inset 0 10px 14px rgba(0, 0, 0, 0.28)

    &--layer
      // Слои в целевой пробирке складываются снизу вверх равными полосами
      position: relative
      height: 25%
      box-shadow: inset 0 6px 10px rgba(0, 0, 0, 0.22)

  // Слои в целевой пробирке складываются снизу вверх: первый налитый — на дне.
  // У column-reverse начало главной оси — дно пробирки, поэтому первый слой
  // оказывается внизу, а flex-start прижимает стопку к дну, и раствор растёт вверх.
  &__layers
    position: absolute
    inset: 0
    display: flex
    flex-direction: column-reverse
    justify-content: flex-start

  // Анимации переливания: жидкость уходит из пробирки и нарастает в целевой
  .drain-leave-active,
  .pour-enter-active,
  .pour-leave-active
    transition: transform 0.6s ease
    transform-origin: bottom

  .drain-leave-to
    transform: scaleY(0)

  .pour-enter-from
    transform: scaleY(0)

  .pour-leave-to
    transform: scaleY(0)

  &__mark
    position: absolute
    inset: 0
    display: flex
    align-items: center
    justify-content: center
    color: rgba(255, 255, 255, 0.55)
    font-family: Georgia, 'Times New Roman', serif
    font-size: clamp(22px, 2.4vw, 32px)

// Жидкость в пробирках полупрозрачная: сквозь неё читается фон и блик стекла
@each $name, $color in $tube-liquids
  .tube__fill--#{$name}
    background: rgba($color, 0.8)

.dot
  width: clamp(28px, 2.6vw, 38px)
  height: clamp(28px, 2.6vw, 38px)
  padding: 0
  border: 3px solid rgba(255, 255, 255, 0.6)
  border-radius: 50%
  cursor: pointer
  transition: transform 0.15s ease, box-shadow 0.15s ease

  &:hover:not(:disabled)
    transform: scale(1.15)

  &:disabled
    cursor: default
    opacity: 0.45

  &:focus-visible
    outline: 3px solid #ffffff
    outline-offset: 3px

  &--active
    box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.9)

@each $name, $color in $tube-liquids
  .dot--#{$name}
    background: $color
</style>
