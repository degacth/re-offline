import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { lastStage, stagePuzzleIds } from '@/data/stages'

/**
 * Прогресс прохождения: какие загадки уже разгаданы.
 * Хранится в памяти — перезагрузка страницы сбрасывает игру.
 */
export const useProgressStore = defineStore('progress', () => {
  const solvedIds = ref<string[]>([])

  /** Пометить загадку как разгаданную */
  function markSolved(id: string) {
    if (!solvedIds.value.includes(id)) solvedIds.value.push(id)
  }

  /** Проверяет, разгадана ли загадка */
  function isSolved(id: string): boolean {
    return solvedIds.value.includes(id)
  }

  /** Идентификаторы всех разгаданных загадок */
  const solvedSet = computed(() => new Set(solvedIds.value))

  /**
   * Игра пройдена: закрыт последний этап.
   * Загадки предыдущих этапов не проверяются: иначе финал не наступал бы,
   * если игрок решал только последний этап, и не наступал бы вовсе, пока
   * впереди есть этапы с ещё не реализованными загадками.
   */
  const gameFinished = computed(() => {
    const ids = stagePuzzleIds(lastStage)
    return ids.length > 0 && ids.every((id) => solvedSet.value.has(id))
  })

  return { solvedIds, markSolved, isSolved, gameFinished }
})
