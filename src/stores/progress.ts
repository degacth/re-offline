import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { puzzles } from '@/data/puzzles'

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
   * Загадки, которые уже открыты игроку (их id перечислен в `next` хотя бы
   * одной разгаданной загадки). Включает и решённые: экран выбора показывает
   * их неактивными замками, чтобы был виден прогресс.
   */
  const unlocked = computed(() => {
    const unlockedIds = new Set<string>()
    for (const puzzle of puzzles) {
      if (solvedSet.value.has(puzzle.id)) {
        for (const nextId of puzzle.next) unlockedIds.add(nextId)
      }
    }
    return puzzles.filter((p) => unlockedIds.has(p.id))
  })

  /** Разгаданы ли все загадки */
  const allSolved = computed(() =>
    puzzles.every((p) => solvedSet.value.has(p.id)),
  )

  return { solvedIds, markSolved, isSolved, unlocked, allSolved }
})
