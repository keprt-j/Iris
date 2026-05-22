import type { ModeSettings } from './types'
import { DEFAULT_MODE_SETTINGS } from './defaults'

export function mergeSettings(
  global: ModeSettings,
  siteOverride: ModeSettings | null | undefined,
): ModeSettings {
  if (!siteOverride) {
    return { ...global }
  }
  return {
    deuteranopia: siteOverride.deuteranopia,
    contrast: siteOverride.contrast,
    links: siteOverride.links,
    errors: siteOverride.errors,
  }
}

export function normalizeModeSettings(
  partial?: Partial<ModeSettings> | null,
): ModeSettings {
  return {
    deuteranopia: partial?.deuteranopia ?? DEFAULT_MODE_SETTINGS.deuteranopia,
    contrast: partial?.contrast ?? DEFAULT_MODE_SETTINGS.contrast,
    links: partial?.links ?? DEFAULT_MODE_SETTINGS.links,
    errors: partial?.errors ?? DEFAULT_MODE_SETTINGS.errors,
  }
}
