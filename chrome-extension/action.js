chrome.action.onClicked.addListener(openInspector)
async function openInspector(tab) {
  const tabId = tab.id
  if (tabId == null) return
  try {
    if (!/^https?:\/\//i.test(tab.url || '')) throw new Error('Unsupported page')
    await chrome.scripting.executeScript({ target: { tabId }, files: ['inspector.js'] })
    await chrome.action.setBadgeText({ tabId, text: '' })
    await chrome.action.setTitle({ tabId, title: 'Toggle UX Studio' })
  } catch {
    await chrome.action.setBadgeText({ tabId, text: '!' }).catch(() => {})
    await chrome.action
      .setTitle({ tabId, title: 'This page is unavailable. Try a regular HTTP or HTTPS website.' })
      .catch(() => {})
  }
}
