export interface ExperienceOrderRecord {
  id?: string
  createdAt?: string
  displayOrder?: number
}

export function getExperienceOrder(record: ExperienceOrderRecord) {
  return typeof record.displayOrder === 'number' && Number.isFinite(record.displayOrder)
    ? record.displayOrder
    : 0
}

export function compareExperiences(
  a: ExperienceOrderRecord,
  b: ExperienceOrderRecord,
) {
  return (
    getExperienceOrder(a) - getExperienceOrder(b) ||
    (a.createdAt ?? '').localeCompare(b.createdAt ?? '') ||
    (a.id ?? '').localeCompare(b.id ?? '')
  )
}

export function nextExperienceOrder(records: readonly ExperienceOrderRecord[]) {
  return Math.max(-1, ...records.map(getExperienceOrder)) + 1
}

export function reorderExperiences<T extends ExperienceOrderRecord>(
  records: readonly T[],
  id: string,
  direction: -1 | 1,
) {
  const ordered = [...records].sort(compareExperiences)
  const index = ordered.findIndex((record) => record.id === id)
  if (index < 0) return undefined

  const target = index + direction
  if (target < 0 || target >= ordered.length)
    return { records: ordered, moved: false }

  const [record] = ordered.splice(index, 1)
  ordered.splice(target, 0, record)
  ordered.forEach((item, position) => {
    item.displayOrder = position
  })
  return { records: ordered, moved: true }
}
