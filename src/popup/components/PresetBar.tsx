interface PresetBarProps {
  onEnableAll: () => void
  onResetAll: () => void
  disabled?: boolean
}

export function PresetBar({
  onEnableAll,
  onResetAll,
  disabled = false,
}: PresetBarProps) {
  return (
    <div className="preset-bar">
      <button
        type="button"
        className="preset-bar__action preset-bar__action--primary"
        disabled={disabled}
        onClick={onEnableAll}
      >
        All recommended
      </button>
      <span className="preset-bar__sep" aria-hidden="true" />
      <button
        type="button"
        className="preset-bar__action"
        disabled={disabled}
        onClick={onResetAll}
      >
        Reset
      </button>
    </div>
  )
}
