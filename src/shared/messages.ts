import type { ExtensionMessage } from './types'

export function isExtensionMessage(value: unknown): value is ExtensionMessage {
  if (!value || typeof value !== 'object') return false
  const type = (value as { type?: unknown }).type
  return (
    type === 'GET_EFFECTIVE_SETTINGS' ||
    type === 'SET_GLOBAL' ||
    type === 'SET_SITE_OVERRIDE' ||
    type === 'SETTINGS_UPDATED'
  )
}
