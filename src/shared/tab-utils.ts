/** Chrome throws when a tab was closed before an API call completes. */
export function isStaleTabError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : ''
  return (
    message.includes('No tab with id') ||
    message.includes('Invalid tab ID') ||
    message.includes('No tab with given id')
  )
}

export async function tabExists(tabId: number): Promise<boolean> {
  try {
    await chrome.tabs.get(tabId)
    return true
  } catch (error) {
    if (isStaleTabError(error)) return false
    throw error
  }
}
