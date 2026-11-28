/**
 * Текст подсказки для вывода на странице.
 * В конфигурации загадок переносы строк задаются знаком `\r` — приводим их
 * к `\n`, которые отображает CSS-правило `white-space: pre-line`.
 */
export function formatHint(hint?: string): string | undefined {
  return hint?.replace(/\r\n?/g, '\n')
}
