import type { ModeSettings, VisionMode } from './types'

export interface ModeMeta {
  id: VisionMode
  key: keyof ModeSettings
  label: string
  description: string
}

export const MODE_LIST: ModeMeta[] = [
  {
    id: 'deuteranopia',
    key: 'deuteranopia',
    label: 'Deuteranopia mode',
    description: 'Adjust colors for red-green color vision deficiency',
  },
  {
    id: 'contrast',
    key: 'contrast',
    label: 'Better contrast',
    description: 'Boost contrast and readability across the page',
  },
  {
    id: 'links',
    key: 'links',
    label: 'Link highlighting',
    description: 'Outline and underline links so they stand out',
  },
  {
    id: 'errors',
    key: 'errors',
    label: 'Error color replacement',
    description: 'Replace hard-to-see red errors with high-contrast orange',
  },
]
