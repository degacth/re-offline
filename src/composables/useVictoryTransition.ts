import { computed, onUnmounted, ref } from 'vue'

/** Длительность праздничной анимации — совпадает с `--animate-duration` в стилях */
const CELEBRATE_MS = 800
/** Длительность исчезновения — совпадает с `--animate-duration` в стилях */
const EXIT_MS = 500

export type VictoryPhase = 'idle' | 'celebrate' | 'exit'

/**
 * Фазы победы: сначала элемент «радуется», затем исчезает, и только потом
 * вызывается `onFinish`. Пока фаза не `idle`, ввод должен быть заблокирован.
 */
export function useVictoryTransition(onFinish: () => void) {
  const phase = ref<VictoryPhase>('idle')
  let timers: ReturnType<typeof setTimeout>[] = []

  function clearTimers() {
    timers.forEach((timer) => clearTimeout(timer))
    timers = []
  }

  // Уход со страницы до конца анимации не должен оставлять висящий переход
  onUnmounted(clearTimers)

  /** Сбрасывает анимацию и отменяет отложенный переход */
  function reset() {
    clearTimers()
    phase.value = 'idle'
  }

  function celebrate() {
    if (phase.value !== 'idle') return
    phase.value = 'celebrate'
    timers.push(
      setTimeout(() => {
        phase.value = 'exit'
        timers.push(setTimeout(onFinish, EXIT_MS))
      }, CELEBRATE_MS),
    )
  }

  const animationClass = computed(() => {
    if (phase.value === 'celebrate') return 'animated tada'
    if (phase.value === 'exit') return 'animated zoomOut'
    return ''
  })

  const isBusy = computed(() => phase.value !== 'idle')

  return { phase, animationClass, isBusy, celebrate, reset }
}
