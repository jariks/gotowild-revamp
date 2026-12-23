export interface CmsImage {
  id?: string
  src?: string
  url?: string
  alt?: string
}
export interface Leader {
  id?: string
  name: string
  role: string
  biography: string
  photo: CmsImage | string
}
export interface Experience {
  id?: string
  version?: number
  slug?: string
  name?: string
  title?: string
  priceEur: number
  priceFrom?: boolean
  country: string
  durationDays: number
  maxGroupSize: number
  description: string | readonly string[]
  gallery: readonly CmsImage[]
  foodDescription?: string
  leaders?: readonly Leader[]
  meetingPlace?: { name: string; address: string; description: string }
  included?: readonly string[]
  excluded?: readonly string[]
  faq?: readonly { question: string; answer: string }[]
  itinerary?: readonly {
    day?: number
    photo: CmsImage | null
    title: string
    description: string
  }[]
  homepageSummary?: string
  homepageImage?: CmsImage
  displayOrder?: number
}
export interface Departure {
  id?: string
  version?: number
  slug: string
  precision?: string
  startsOn: string
  endsOn?: string
  durationDays?: number
  status: string
  published?: boolean
  experienceArchived?: boolean
  archived?: boolean
  label?: string
  dateLabel?: string
  note?: string
}
export function vilniusToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Vilnius',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}
export function validateExperienceForPublication(value: Experience) {
  const errors: string[] = []
  const required = (value: unknown, key: string) => {
    if (typeof value !== 'string' || !value.trim()) errors.push(key)
  }
  required(value.name ?? value.title, 'name')
  required(value.country, 'country')
  required(
    Array.isArray(value.description) ? value.description.join('\n') : value.description,
    'description',
  )
  for (const key of ['priceEur', 'durationDays', 'maxGroupSize'] as const) {
    if (
      !Number.isFinite(value[key]) ||
      value[key] <= 0 ||
      (key !== 'priceEur' && !Number.isInteger(value[key]))
    )
      errors.push(key)
  }
  if (!value.gallery?.length) errors.push('gallery')
  value.gallery?.forEach((photo, index) => {
    if (!photo || !(photo.id || photo.url || photo.src)) errors.push(`gallery[${index}]`)
  })
  for (const key of ['included', 'excluded'] as const)
    value[key]?.forEach((row, i) => required(row, `${key}[${i}]`))
  value.faq?.forEach((row, i) => {
    required(row.question, `faq[${i}].question`)
    required(row.answer, `faq[${i}].answer`)
  })
  value.itinerary?.forEach((row, i) => {
    if (!row.photo || !(row.photo.id || row.photo.src || row.photo.url))
      errors.push(`itinerary[${i}].photo`)
    required(row.title, `itinerary[${i}].title`)
    required(row.description, `itinerary[${i}].description`)
  })
  if (value.meetingPlace && Object.values(value.meetingPlace).some(Boolean))
    for (const key of ['name', 'address', 'description'] as const)
      required(value.meetingPlace[key], `meetingPlace.${key}`)
  return { valid: !errors.length, errors }
}
export function createDepartureSlug(
  value: { precision: string; startsOn: string; endsOn?: string },
  existing: readonly string[],
) {
  const base = value.startsOn + (value.precision === 'window' ? '-approx' : '')
  let slug = base
  let suffix = 2
  while (existing.includes(slug)) slug = `${base}-${suffix++}`
  return slug
}
export function isDeparturePast(value: Omit<Departure, 'slug'>, today = vilniusToday()) {
  const latest =
    value.precision === 'month' || value.startsOn.length === 7
      ? new Date(
          Date.UTC(Number(value.startsOn.slice(0, 4)), Number(value.startsOn.slice(5, 7)), 0),
        )
      : new Date(`${value.endsOn || value.startsOn}T00:00:00Z`)
  latest.setUTCDate(latest.getUTCDate() + (value.durationDays ?? 4))
  return today > latest.toISOString().slice(0, 10)
}
export function getDepartureVisibility(value: Omit<Departure, 'slug'>, today = vilniusToday()) {
  const landing = value.published !== false
  return {
    homepage:
      landing &&
      !value.experienceArchived &&
      !value.archived &&
      value.status !== 'cancelled' &&
      !isDeparturePast(value, today),
    landing,
  }
}
export function groupPublicDeparturesByMonth<T extends Departure>(
  values: readonly T[],
  today = vilniusToday(),
) {
  const groups = new Map<string, T[]>()
  for (const value of [...values].sort((a, b) => a.startsOn.localeCompare(b.startsOn))) {
    if (!getDepartureVisibility(value, today).homepage) continue
    const key = value.startsOn.slice(0, 7)
    groups.set(key, [...(groups.get(key) ?? []), value])
  }
  return [...groups].map(([key, departures]) => ({ key, departures }))
}
export function buildPublishedExperienceSnapshot<T extends Experience>(value: T): T {
  return structuredClone(value)
}
export function departureLabel(value: Departure) {
  if (value.dateLabel || value.label) return value.dateLabel || value.label || ''
  return `${value.startsOn}${value.precision === 'window' ? ` – ${value.endsOn} (apytiksliai)` : ''}`
}
