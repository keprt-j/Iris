import type { ModeMeta } from '../../shared/mode-meta'

interface ModeToggleProps {
  meta: ModeMeta
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
}

export function ModeToggle({
  meta,
  checked,
  disabled = false,
  onChange,
}: ModeToggleProps) {
  return (
    <div className={`mode-row${checked ? ' mode-row--on' : ''}`}>
      <div className="mode-row__text">
        <span className="mode-row__label">{meta.label}</span>
        <span className="mode-row__desc">{meta.description}</span>
      </div>
      <button
        type="button"
        role="switch"
        className="switch"
        aria-checked={checked}
        aria-label={`${meta.label}: ${checked ? 'on' : 'off'}`}
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <span className="switch__thumb" />
      </button>
    </div>
  )
}
