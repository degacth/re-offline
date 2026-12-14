import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

/**
 * Модификаторы, которые нужно зажать одновременно: Shift и Ctrl
 * по одному с каждой стороны клавиатуры. `code` не зависит от раскладки.
 */
const SECRET_KEYS: readonly string[] = ['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight']

/**
 * Скрытый переход на страницу правил: одновременно зажаты Shift и Ctrl
 * слева и справа. Слушатели висят на window, поэтому сочетание работает
 * на любом экране игры.
 */
export function useRulesShortcut() {
  const router = useRouter()
  const pressed = new Set<string>()

  function onKeyDown(event: KeyboardEvent) {
    if (!SECRET_KEYS.includes(event.code)) return

    pressed.add(event.code)
    if (!SECRET_KEYS.every((key) => pressed.has(key))) return
    // Уже на странице правил — повторно не переходим
    if (router.currentRoute.value.name === 'rules') return

    pressed.clear()
    router.push({ name: 'rules' })
  }

  function onKeyUp(event: KeyboardEvent) {
    pressed.delete(event.code)
  }

  /** Фокус ушёл из окна — keyup уже не придёт, сбрасываем состояние */
  function reset() {
    pressed.clear()
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', reset)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', reset)
  })
}
