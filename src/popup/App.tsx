import { useCallback, useEffect, useState } from 'react'
import { ALL_MODES_ENABLED, DEFAULT_MODE_SETTINGS } from '../shared/defaults'
import { MODE_LIST } from '../shared/mode-meta'
import {
  getEffective,
  getGlobal,
  getSiteOverride,
  resetGlobal,
  setAllGlobalEnabled,
  setGlobal,
  setSiteOverride,
} from '../shared/storage'
import type { ModeSettings } from '../shared/types'
import { ModeToggle } from './components/ModeToggle'
import { PresetBar } from './components/PresetBar'
import { SiteOverrideBanner } from './components/SiteOverrideBanner'
import { ThemeToggle } from './components/ThemeToggle'
import { isStaleTabError } from '../shared/tab-utils'
import { useTheme } from './hooks/useTheme'

async function getActiveTabHostname(): Promise<string | null> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab?.url) return null
  try {
    return new URL(tab.url).hostname
  } catch {
    return null
  }
}

async function notifyActiveTab(): Promise<void> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab?.id === undefined) return
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'SETTINGS_UPDATED' })
  } catch (error) {
    if (isStaleTabError(error)) return
    // Content script may not be available on restricted pages
  }
}

interface LoadedState {
  globalSettings: ModeSettings
  siteSettings: ModeSettings
  effectiveSettings: ModeSettings
  hostname: string | null
  siteOverrideEnabled: boolean
}

async function fetchPopupState(): Promise<LoadedState> {
  const host = await getActiveTabHostname()
  const global = await getGlobal()

  if (!host) {
    return {
      globalSettings: global,
      siteSettings: global,
      effectiveSettings: global,
      hostname: null,
      siteOverrideEnabled: false,
    }
  }

  const override = await getSiteOverride(host)
  const hasOverride = override !== null
  const effective = await getEffective(host)

  return {
    globalSettings: global,
    siteSettings: hasOverride && override ? override : global,
    effectiveSettings: effective,
    hostname: host,
    siteOverrideEnabled: hasOverride,
  }
}

export default function App() {
  const { theme, setTheme, ready: themeReady } = useTheme()
  const [globalSettings, setGlobalSettings] =
    useState<ModeSettings>(DEFAULT_MODE_SETTINGS)
  const [siteSettings, setSiteSettings] =
    useState<ModeSettings>(DEFAULT_MODE_SETTINGS)
  const [effectiveSettings, setEffectiveSettings] =
    useState<ModeSettings>(DEFAULT_MODE_SETTINGS)
  const [hostname, setHostname] = useState<string | null>(null)
  const [siteOverrideEnabled, setSiteOverrideEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [reloadToken, setReloadToken] = useState(0)

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadToken((n) => n + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    fetchPopupState()
      .then((state) => {
        if (cancelled) return
        setGlobalSettings(state.globalSettings)
        setSiteSettings(state.siteSettings)
        setEffectiveSettings(state.effectiveSettings)
        setHostname(state.hostname)
        setSiteOverrideEnabled(state.siteOverrideEnabled)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load settings.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const persist = useCallback(
    async (action: () => Promise<void>) => {
      setSaving(true)
      setError(null)
      try {
        await action()
        await notifyActiveTab()
        if (hostname) {
          setEffectiveSettings(await getEffective(hostname))
        }
      } catch {
        setError('Could not save settings.')
        reload()
      } finally {
        setSaving(false)
      }
    },
    [hostname, reload],
  )

  const handleGlobalChange = (key: keyof ModeSettings, value: boolean) => {
    const next = { ...globalSettings, [key]: value }
    setGlobalSettings(next)
    void persist(async () => {
      await setGlobal({ [key]: value })
      if (!siteOverrideEnabled) {
        setSiteSettings(next)
      }
    })
  }

  const handleEnableAll = () => {
    setGlobalSettings(ALL_MODES_ENABLED)
    if (!siteOverrideEnabled) {
      setSiteSettings(ALL_MODES_ENABLED)
    }
    void persist(async () => {
      await setAllGlobalEnabled()
    })
  }

  const handleResetAll = () => {
    setGlobalSettings(DEFAULT_MODE_SETTINGS)
    if (!siteOverrideEnabled) {
      setSiteSettings(DEFAULT_MODE_SETTINGS)
    }
    void persist(async () => {
      await resetGlobal()
    })
  }

  const handleToggleSiteOverride = (enabled: boolean) => {
    if (!hostname) return
    setSiteOverrideEnabled(enabled)
    if (enabled) {
      setSiteSettings(globalSettings)
      void persist(async () => {
        await setSiteOverride(hostname, globalSettings)
      })
    } else {
      void persist(async () => {
        await setSiteOverride(hostname, null)
        setSiteSettings(globalSettings)
      })
    }
  }

  const handleSiteSettingChange = (key: keyof ModeSettings, value: boolean) => {
    if (!hostname) return
    const next = { ...siteSettings, [key]: value }
    setSiteSettings(next)
    void persist(async () => {
      await setSiteOverride(hostname, next)
    })
  }

  const handleResetSite = () => {
    if (!hostname) return
    setSiteOverrideEnabled(false)
    setSiteSettings(globalSettings)
    void persist(async () => {
      await setSiteOverride(hostname, null)
    })
  }

  const busy = loading || saving || !themeReady

  return (
    <div className={`popup${busy ? ' popup--busy' : ''}`}>
      <header className="popup__header">
        <div className="popup__brand">
          <h1 className="popup__title">Iris</h1>
          <p className="popup__subtitle">Web vision modes</p>
        </div>
        <ThemeToggle theme={theme} onChange={setTheme} />
      </header>

      {error && (
        <p className="toast toast--error" role="alert">
          {error}
        </p>
      )}

      <section className="section">
        <p className="section-label">Global</p>
        <PresetBar
          disabled={busy}
          onEnableAll={handleEnableAll}
          onResetAll={handleResetAll}
        />
        <div className="mode-list">
          {MODE_LIST.map((meta) => (
            <ModeToggle
              key={meta.id}
              meta={meta}
              checked={globalSettings[meta.key]}
              disabled={busy}
              onChange={(value) => handleGlobalChange(meta.key, value)}
            />
          ))}
        </div>
      </section>

      <SiteOverrideBanner
        hostname={hostname}
        siteOverrideEnabled={siteOverrideEnabled}
        siteSettings={siteSettings}
        effectiveSettings={effectiveSettings}
        disabled={busy}
        onToggleOverride={handleToggleSiteOverride}
        onSiteSettingChange={handleSiteSettingChange}
        onResetSite={handleResetSite}
      />

      <footer className="popup__footer">
        <span className="popup__version">0.1</span>
      </footer>
    </div>
  )
}
