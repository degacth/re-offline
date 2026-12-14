import { puzzles } from '@/data/puzzles'

/**
 * Этапы игры: каждый этап — группа загадок, которые открываются вместе.
 * Этап 1 — стартовые загадки (те, на которые никто не ссылается в `next`),
 * этап 2 — их `next`, и так далее.
 *
 * В этапах могут быть id загадок, которых ещё нет в `puzzles`: такие замки
 * показываются на экране выбора как «в разработке».
 */
export const stages: string[][] = (() => {
  const referenced = new Set<string>()
  for (const puzzle of puzzles) {
    for (const nextId of puzzle.next) referenced.add(nextId)
  }

  const result: string[][] = []
  const seen = new Set<string>()
  let current = puzzles.filter((p) => !referenced.has(p.id)).map((p) => p.id)

  while (current.length > 0) {
    const stage = current.filter((id) => !seen.has(id))
    if (stage.length === 0) break
    result.push(stage)
    for (const id of stage) seen.add(id)

    const next = new Set<string>()
    for (const id of stage) {
      const puzzle = puzzles.find((p) => p.id === id)
      for (const nextId of puzzle?.next ?? []) {
        if (!seen.has(nextId)) next.add(nextId)
      }
    }
    current = [...next]
  }

  return result
})()

/** Все id загадок всех этапов, включая ещё не реализованные */
export const allPuzzleIds = stages.flat()

/** Номер последнего этапа — закрытие этого этапа означает конец игры */
export const lastStage = stages.length

/** Номер этапа загадки (с единицы) или 0, если загадка не найдена */
export function stageOf(puzzleId: string): number {
  const index = stages.findIndex((ids) => ids.includes(puzzleId))
  return index === -1 ? 0 : index + 1
}

/** Id загадок этапа по номеру (с единицы) */
export function stagePuzzleIds(stageNumber: number): string[] {
  return stages[stageNumber - 1] ?? []
}

/**
 * Фоны экранов выбора по номеру экрана (`/select/:id`).
 * У каждого экрана свой кадр: загадки занимают re1–re3, экраны выбора — re4–re5.
 */
export const selectBackgrounds: Record<number, string> = {
  1: '/backgrounds/re4.jpg',
  2: '/backgrounds/re5.jpg',
}

/** Текстовые подсказки на экране выбора: сверху и снизу от замков */
export interface SelectHints {
  top?: string
  bottom?: string
}

/** Подсказки экранов выбора по номеру экрана (`/select/:id`) */
export const selectHints: Record<number, SelectHints> = {
  1: {
    top:
      'В шкафчике, с ложками и вилками, я положил свои инструменты, ' +
      'которыми часто пользуюсь, без них у меня ничего бы не получилось.\n' +
      'Возьми их, может тебе пригодятся.'
      ,
    bottom:
      'ОСВОБОДИ ОДНОГО ЗАРАЖЁННОГО.\n Его пробудит фраза, ' +
      'произнесённая громко 3 раза: «Мёртвый, стань живым!».',
  },
  2: {
    top:
      'В духовке лежат мои любимые вещи.\n Можешь взять их, если хочешь с ними ' +
      'поиграть. Смотри, не сломай.',
    bottom:
      'ВОСКРЕСИ ОДНОГО ЗАРАЖЁННОГО ФРАЗОЙ,\n громко произнесённой три раза: ' +
      '«Иди на свет!».',
  },
}
