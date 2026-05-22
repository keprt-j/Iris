import { MODE_LIST } from '../../shared/mode-meta'
import type { ModeSettings } from '../../shared/types'
import { ModeToggle } from './ModeToggle'

interface SiteOverrideBannerProps {
  hostname: string | null
  siteOverrideEnabled: boolean
  siteSettings: ModeSettings
  effectiveSettings: ModeSettings
  disabled?: boolean
  onToggleOverride: (enabled: boolean) => void
  onSiteSettingChange: (key: keyof ModeSettings, value: boolean) => void
  onResetSite: () => void
}

function activeSummary(settings: ModeSettings): string {
  const labels = [
    settings.deuteranopia && 'Deuteranopia',
    settings.contrast && 'Contrast',
    settings.links && 'Links',
    settings.errors && 'Errors',
  ].filter(Boolean)
  return labels.length ? labels.join(' · ') : 'None'
}

export function SiteOverrideBanner({
  hostname,
  siteOverrideEnabled,
  siteSettings,
  effectiveSettings,
  disabled = false,
  onToggleOverride,
  onSiteSettingChange,
  onResetSite,
}: SiteOverrideBannerProps) {
  const hostLabel = hostname ?? 'No active tab'

  return (
    <section className="site-block">
      <div className="site-block__top">
        <div>
          <p className="section-label">This site</p>
          <p className="site-block__host" title={hostLabel}>
            {hostLabel}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          className="switch switch--compact"
          aria-checked={siteOverrideEnabled}
          aria-label="Custom settings for this site"
          disabled={disabled || !hostname}
          onClick={() => onToggleOverride(!siteOverrideEnabled)}
        >
          <span className="switch__thumb" />
        </button>
      </div>

      <p className="site-block__hint">
        {siteOverrideEnabled ? 'Per-site override' : 'Using global settings'}
        <span className="site-block__dot" aria-hidden="true">
          ·
        </span>
        {activeSummary(effectiveSettings)}
      </p>

      {siteOverrideEnabled && hostname && (
        <div className="site-block__panel">
          <div className="mode-list">
            {MODE_LIST.map((meta) => (
              <ModeToggle
                key={meta.id}
                meta={meta}
                checked={siteSettings[meta.key]}
                disabled={disabled}
                onChange={(value) => onSiteSettingChange(meta.key, value)}
              />
            ))}
          </div>
          <button
            type="button"
            className="text-btn"
            disabled={disabled}
            onClick={onResetSite}
          >
            Reset site to global
          </button>
        </div>
      )}
    </section>
  )
}
