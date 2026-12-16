import { HUNTS_STORAGE_KEY, parseHunts, type Hunt } from '@/lib/hunts'
import {
  COLLECTIONS_STORAGE_KEY,
  createSyncPayload,
  defaultCollectionFilters,
  parseSyncPayload,
  readCollections,
  readSettings,
  SETTINGS_STORAGE_KEY,
  writeCollections,
  writeSettings,
} from '@/lib/pokedex'
import type { NamedCollection, PokedexSyncPayload } from '@/types/pokedex'

export interface GlobalBackup {
  format: 'pokedex-global-backup'
  version: 1
  exportedAt: string
  pokedex: PokedexSyncPayload
  hunts: Hunt[]
}

export interface ParsedBackup {
  exportedAt: string
  pokedex?: PokedexSyncPayload
  hunts?: Hunt[]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isExportDate = (
  value: unknown,
): value is Record<string, unknown> & { exportedAt: string } =>
  isRecord(value) && typeof value.exportedAt === 'string'

export function createGlobalBackup(): GlobalBackup {
  const rawHunts = localStorage.getItem(HUNTS_STORAGE_KEY)
  const hunts = rawHunts ? parseHunts(JSON.parse(rawHunts)) : []
  const settings = readSettings()
  const legacyPokemonTotal = Number(localStorage.getItem('totalPokemonEncountered'))
  const legacyShinyTotal = Number(localStorage.getItem('totalShinyPokemonEncountered'))

  return {
    format: 'pokedex-global-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    pokedex: createSyncPayload(readCollections(), {
      ...settings,
      totalPokemonEncountered: Number.isFinite(legacyPokemonTotal)
        ? Math.max(settings.totalPokemonEncountered, legacyPokemonTotal)
        : settings.totalPokemonEncountered,
      totalShinyPokemonEncountered: Number.isFinite(legacyShinyTotal)
        ? Math.max(settings.totalShinyPokemonEncountered, legacyShinyTotal)
        : settings.totalShinyPokemonEncountered,
    }),
    hunts,
  }
}

export function parseBackup(rawValue: string): ParsedBackup {
  const parsed: unknown = JSON.parse(rawValue)

  if (!isRecord(parsed) || !isExportDate(parsed)) {
    throw new Error('The selected file is not a valid backup.')
  }

  if (parsed.format === 'pokedex-global-backup') {
    if (parsed.version !== 1) {
      throw new Error('Unsupported backup file version.')
    }

    return {
      exportedAt: parsed.exportedAt,
      pokedex: parseSyncPayload(JSON.stringify(parsed.pokedex)),
      hunts: parseHunts(parsed.hunts),
    }
  }

  if ('hunts' in parsed) {
    return {
      exportedAt: parsed.exportedAt,
      hunts: parseHunts(parsed.hunts),
    }
  }

  if ('version' in parsed) {
    return {
      exportedAt: parsed.exportedAt,
      pokedex: parseSyncPayload(rawValue),
    }
  }

  throw new Error('The selected file is not a supported backup.')
}

const getImportedCollections = (payload: PokedexSyncPayload): NamedCollection[] =>
  payload.collections.length
    ? payload.collections
    : [
        {
          id: payload.settings.activeCollectionId,
          name: 'Main Collection',
          state: payload.collection ?? { normal: [], shiny: [], tags: {} },
          filters: { ...defaultCollectionFilters },
        },
      ]

export function restoreBackup(payload: ParsedBackup): void {
  const affectedKeys = [
    ...(payload.pokedex
      ? [
          COLLECTIONS_STORAGE_KEY,
          SETTINGS_STORAGE_KEY,
          'totalPokemonEncountered',
          'totalShinyPokemonEncountered',
        ]
      : []),
    ...(payload.hunts ? [HUNTS_STORAGE_KEY] : []),
  ]
  const previousValues = new Map(affectedKeys.map((key) => [key, localStorage.getItem(key)]))

  try {
    if (payload.pokedex) {
      const collections = getImportedCollections(payload.pokedex)
      const active = collections.find((collection) =>
        collection.id === payload.pokedex?.settings.activeCollectionId,
      ) ?? collections[0]

      writeCollections(collections)
      writeSettings({
        ...payload.pokedex.settings,
        activeCollectionId: active?.id ?? payload.pokedex.settings.activeCollectionId,
      })
      localStorage.setItem('totalPokemonEncountered', String(payload.pokedex.settings.totalPokemonEncountered))
      localStorage.setItem('totalShinyPokemonEncountered', String(payload.pokedex.settings.totalShinyPokemonEncountered))
    }

    if (payload.hunts) {
      localStorage.setItem(HUNTS_STORAGE_KEY, JSON.stringify(payload.hunts))
    }
  } catch (error) {
    let rollbackError: unknown

    for (const [key, value] of previousValues) {
      try {
        if (value === null) {
          localStorage.removeItem(key)
        } else {
          localStorage.setItem(key, value)
        }
      } catch (err) {
        rollbackError = err
      }
    }

    const message = error instanceof Error ? error.message : String(error)
    if (rollbackError) {
      throw new Error(`Unable to restore backup: ${message}. Rollback also failed: ${String(rollbackError)}`)
    }
    throw new Error(`Unable to restore backup: ${message}`)
  }
}
