/**
 * Кэш аудио на уровне модуля, а не компонента.
 * Благодаря этому звук продолжает играть после перехода на другую страницу:
 * компонент размонтируется, а объект `Audio` живёт дальше.
 */
const cache = new Map<string, HTMLAudioElement>()

function getAudio(src: string): HTMLAudioElement {
  let audio = cache.get(src)
  if (!audio) {
    audio = new Audio(src)
    cache.set(src, audio)
  }
  return audio
}

/**
 * Проигрывает звук с начала.
 * Браузер может заблокировать воспроизведение (например, без действия
 * пользователя) — в этом случае игра продолжается молча, без ошибки.
 */
export function playSound(src: string) {
  const audio = getAudio(src)
  audio.currentTime = 0
  void audio.play().catch(() => {})
}
