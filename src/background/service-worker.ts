import { LEGACY_STORAGE_KEY, STORAGE_KEY } from '../shared/defaults'
import { isExtensionMessage } from '../shared/messages'
import {
  getEffective,
  getGlobal,
  getSiteOverride,
  hasAnyModeEnabled,
  setGlobal,
  setSiteOverride,
} from '../shared/storage'
import { isStaleTabError, tabExists } from '../shared/tab-utils'

async function broadcastSettingsUpdated(): Promise<void> {
  const tabs = await chrome.tabs.query({})
  await Promise.all(
    tabs.map(async (tab) => {
      if (tab.id === undefined) return
      if (!(await tabExists(tab.id))) return
      try {
        await chrome.tabs.sendMessage(tab.id, { type: 'SETTINGS_UPDATED' })
      } catch (error) {
        if (!isStaleTabError(error)) {
          // Restricted pages, missing content script, etc.
        }
      }
    }),
  )
}

async function updateBadgeForTab(tabId: number, host: string): Promise<void> {
  if (!(await tabExists(tabId))) return

  const effective = await getEffective(host)
  const active = hasAnyModeEnabled(effective)

  try {
    await chrome.action.setBadgeText({
      tabId,
      text: active ? 'ON' : '',
    })
    await chrome.action.setBadgeBackgroundColor({
      tabId,
      color: '#111111',
    })
  } catch (error) {
    if (!isStaleTabError(error)) throw error
  }
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (
    area !== 'local' ||
    (!changes[STORAGE_KEY] && !changes[LEGACY_STORAGE_KEY])
  ) {
    return
  }
  void broadcastSettingsUpdated()
})

chrome.runtime.onMessage.addListener(
  (message: unknown, _sender, sendResponse) => {
    if (!isExtensionMessage(message)) return false

    const handle = async (): Promise<unknown> => {
      switch (message.type) {
        case 'GET_EFFECTIVE_SETTINGS':
          return getEffective(message.host)
        case 'SET_GLOBAL':
          await setGlobal(message.settings)
          await broadcastSettingsUpdated()
          return getGlobal()
        case 'SET_SITE_OVERRIDE':
          await setSiteOverride(message.host, message.settings)
          await broadcastSettingsUpdated()
          return getSiteOverride(message.host)
        case 'SETTINGS_UPDATED':
          return { ok: true }
        default:
          return null
      }
    }

    void handle().then(sendResponse)
    return true
  },
)

chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url || tab.id === undefined) {
    return
  }
  try {
    const host = new URL(tab.url).hostname
    void updateBadgeForTab(tab.id, host)
  } catch {
    // Ignore invalid URLs
  }
})

chrome.tabs.onActivated.addListener((activeInfo) => {
  void (async () => {
    let tab: chrome.tabs.Tab
    try {
      tab = await chrome.tabs.get(activeInfo.tabId)
    } catch (error) {
      if (isStaleTabError(error)) return
      throw error
    }
    if (!tab.url) return
    try {
      const host = new URL(tab.url).hostname
      await updateBadgeForTab(activeInfo.tabId, host)
    } catch {
      // Ignore invalid URLs
    }
  })()
})
