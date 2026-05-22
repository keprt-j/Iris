import type { ModeSettings } from '../shared/types'

const SVG_ID = 'va-filters-root'
const DEUTERANOPIA_FILTER_ID = 'va-deuteranopia-matrix'

/**
 * Deuteranopia correction matrix (sRGB, row-major 4x5 feColorMatrix).
 * Derived from common daltonization / color-vision simulation literature
 * (Brettel et al. style matrices, adapted for accessibility recoloring).
 */
const DEUTERANOPIA_MATRIX =
  '0.625 0.375 0     0 0 ' +
  '0.7   0.3   0     0 0 ' +
  '0     0.3   0.7   0 0 ' +
  '0     0     0     1 0'

function ensureFilterSvg(): void {
  if (document.getElementById(SVG_ID)) return

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.id = SVG_ID
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute(
    'style',
    'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none',
  )

  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
  const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
  filter.id = DEUTERANOPIA_FILTER_ID

  const matrix = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'feColorMatrix',
  )
  matrix.setAttribute('type', 'matrix')
  matrix.setAttribute('values', DEUTERANOPIA_MATRIX)

  filter.appendChild(matrix)
  defs.appendChild(filter)
  svg.appendChild(defs)

  const parent = document.documentElement ?? document.body ?? document
  parent.insertBefore(svg, parent.firstChild)
}

export function applyModes(settings: ModeSettings): void {
  const root = document.documentElement
  if (!root) return

  if (settings.deuteranopia) {
    ensureFilterSvg()
  }

  root.toggleAttribute('data-va-deuteranopia', settings.deuteranopia)
  root.toggleAttribute('data-va-contrast', settings.contrast)
  root.toggleAttribute('data-va-links', settings.links)
  root.toggleAttribute('data-va-errors', settings.errors)
}
