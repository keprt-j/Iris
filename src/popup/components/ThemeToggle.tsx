import type { Theme } from '../hooks/useTheme'

interface ThemeToggleProps {
  theme: Theme
  onChange: (theme: Theme) => void
}

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div className="theme-toggle" role="group" aria-label="Color theme">
      <button
        type="button"
        className={`theme-toggle__btn${theme === 'light' ? ' theme-toggle__btn--active' : ''}`}
        aria-pressed={theme === 'light'}
        onClick={() => onChange('light')}
      >
        Light
      </button>
      <button
        type="button"
        className={`theme-toggle__btn${theme === 'dark' ? ' theme-toggle__btn--active' : ''}`}
        aria-pressed={theme === 'dark'}
        onClick={() => onChange('dark')}
      >
        Dark
      </button>
    </div>
  )
}
