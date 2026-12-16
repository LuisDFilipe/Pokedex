export interface Hunt {
  id: string
  target: string
  sprite?: string | null
  resets: number
  createdAt: string
  updatedAt?: string
  sortOrder?: number
  dailyResets?: Record<string, number>
  odds?: number
  incrementBy?: number
  completed?: boolean
  completedAt?: string
}

export const HUNTS_STORAGE_KEY = 'pokedex-hunts'

export const isHunt = (value: unknown): value is Hunt =>
  typeof value === 'object'
  && value !== null
  && 'id' in value
  && typeof value.id === 'string'
  && 'target' in value
  && typeof value.target === 'string'
  && (!('sprite' in value) || typeof value.sprite === 'string' || value.sprite === null)
  && 'resets' in value
  && typeof value.resets === 'number'
  && Number.isSafeInteger(value.resets)
  && value.resets >= 0
  && 'createdAt' in value
  && typeof value.createdAt === 'string'
  && (!('updatedAt' in value) || typeof value.updatedAt === 'string')
  && (!('sortOrder' in value) || (typeof value.sortOrder === 'number' && Number.isSafeInteger(value.sortOrder)))
  && (!('dailyResets' in value)
    || (typeof value.dailyResets === 'object'
      && value.dailyResets !== null
      && !Array.isArray(value.dailyResets)
      && Object.entries(value.dailyResets).every(([date, count]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date)
        && typeof count === 'number'
        && Number.isSafeInteger(count)
        && count >= 0)))
  && (!('odds' in value)
    || (typeof value.odds === 'number' && Number.isSafeInteger(value.odds) && value.odds > 0))
  && (!('incrementBy' in value)
    || (typeof value.incrementBy === 'number' && Number.isSafeInteger(value.incrementBy) && value.incrementBy > 0))
  && (!('completed' in value) || typeof value.completed === 'boolean')
  && (!('completedAt' in value) || typeof value.completedAt === 'string')

export function parseHunts(value: unknown): Hunt[] {
  if (!Array.isArray(value) || !value.every(isHunt)) {
    throw new Error('The backup contains invalid hunt data.')
  }

  if (new Set(value.map((hunt) => hunt.id)).size !== value.length) {
    throw new Error('The backup contains duplicate hunt IDs.')
  }

  return value
}
