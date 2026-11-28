import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { allPuzzleIds } from '@/data/stages'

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
   * Разгаданы ли все загадки игры.
   * Учитываются и этапы, которые ещё не реализованы: пока в них есть
   * нерешённые id, игра не считается пройденной.
   */
  const allSolved = computed(() =>
    allPuzzleIds.every((id) => solvedSet.value.has(id)),
  )

  return { solvedIds, markSolved, isSolved, allSolved }
})
