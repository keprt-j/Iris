import type { ModeSettings } from './types'

export const DEFAULT_MODE_SETTINGS: ModeSettings = {
  deuteranopia: false,
  contrast: false,
  links: false,
  errors: false,
}

export const ALL_MODES_ENABLED: ModeSettings = {
  deuteranopia: true,
  contrast: true,
  links: true,
  errors: true,
}

export const STORAGE_KEY = 'iris'
export const LEGACY_STORAGE_KEY = 'visionAccessibility'
