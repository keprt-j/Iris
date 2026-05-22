import {
  ALL_MODES_ENABLED,
  DEFAULT_MODE_SETTINGS,
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
} from './defaults'
import { mergeSettings, normalizeModeSettings } from './merge-settings'
import type { ModeSettings, StorageSchema } from './types'

async function readSchema(): Promise<StorageSchema> {
  const result = await chrome.storage.local.get([STORAGE_KEY, LEGACY_STORAGE_KEY])
  let raw = result[STORAGE_KEY] as StorageSchema | undefined
  if (!raw && result[LEGACY_STORAGE_KEY]) {
    raw = result[LEGACY_STORAGE_KEY] as StorageSchema
    await chrome.storage.local.set({ [STORAGE_KEY]: raw })
    await chrome.storage.local.remove(LEGACY_STORAGE_KEY)
  }
  return {
    global: normalizeModeSettings(raw?.global),
    sites: raw?.sites ?? {},
  }
}

async function writeSchema(schema: StorageSchema): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: schema })
}

export async function getGlobal(): Promise<ModeSettings> {
  const schema = await readSchema()
  return schema.global
}

export async function setGlobal(partial: Partial<ModeSettings>): Promise<void> {
  const schema = await readSchema()
  schema.global = normalizeModeSettings({ ...schema.global, ...partial })
  await writeSchema(schema)
}

export async function getSiteOverride(
  host: string,
): Promise<ModeSettings | null> {
  const schema = await readSchema()
  const override = schema.sites[host]
  return override ? normalizeModeSettings(override) : null
}

export async function setSiteOverride(
  host: string,
  settings: ModeSettings | null,
): Promise<void> {
  const schema = await readSchema()
  if (settings === null) {
    delete schema.sites[host]
  } else {
    schema.sites[host] = normalizeModeSettings(settings)
  }
  await writeSchema(schema)
}

export async function getEffective(host: string): Promise<ModeSettings> {
  const schema = await readSchema()
  return mergeSettings(schema.global, schema.sites[host] ?? null)
}

export async function setAllGlobalEnabled(): Promise<void> {
  const schema = await readSchema()
  schema.global = { ...ALL_MODES_ENABLED }
  await writeSchema(schema)
}

export async function resetGlobal(): Promise<void> {
  const schema = await readSchema()
  schema.global = { ...DEFAULT_MODE_SETTINGS }
  await writeSchema(schema)
}

export function hasAnyModeEnabled(settings: ModeSettings): boolean {
  return (
    settings.deuteranopia ||
    settings.contrast ||
    settings.links ||
    settings.errors
  )
}
