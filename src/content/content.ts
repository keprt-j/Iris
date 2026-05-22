import { applyModes } from './apply-modes'
import { LEGACY_STORAGE_KEY, STORAGE_KEY } from '../shared/defaults'
import { isExtensionMessage } from '../shared/messages'
import { getEffective } from '../shared/storage'

async function refresh(): Promise<void> {
  const host = location.hostname
  const settings = await getEffective(host)
  applyModes(settings)
}

void refresh()

chrome.storage.onChanged.addListener((changes, area) => {
  if (
    area !== 'local' ||
    (!changes[STORAGE_KEY] && !changes[LEGACY_STORAGE_KEY])
  ) {
    return
  }
  void refresh()
})

chrome.runtime.onMessage.addListener((message: unknown) => {
  if (!isExtensionMessage(message)) return
  if (message.type === 'SETTINGS_UPDATED') {
    void refresh()
  }
})
