export type VisionMode = 'deuteranopia' | 'contrast' | 'links' | 'errors'

export interface ModeSettings {
  deuteranopia: boolean
  contrast: boolean
  links: boolean
  errors: boolean
}

export interface StorageSchema {
  global: ModeSettings
  sites: Record<string, ModeSettings>
}

export type MessageType =
  | 'GET_EFFECTIVE_SETTINGS'
  | 'SET_GLOBAL'
  | 'SET_SITE_OVERRIDE'
  | 'SETTINGS_UPDATED'

export interface GetEffectiveMessage {
  type: 'GET_EFFECTIVE_SETTINGS'
  host: string
}

export interface SetGlobalMessage {
  type: 'SET_GLOBAL'
  settings: Partial<ModeSettings>
}

export interface SetSiteOverrideMessage {
  type: 'SET_SITE_OVERRIDE'
  host: string
  settings: ModeSettings | null
}

export interface SettingsUpdatedMessage {
  type: 'SETTINGS_UPDATED'
}

export type ExtensionMessage =
  | GetEffectiveMessage
  | SetGlobalMessage
  | SetSiteOverrideMessage
  | SettingsUpdatedMessage
