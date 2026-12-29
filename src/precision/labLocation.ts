import { useSyncExternalStore } from 'react'

// A lab edit updates its own history entry. Only the lab and links that expose
// its current parameters need to re-render on every keystroke.
const labChange = 'precision:change'
function subscribe(notify: () => void) {
  window.addEventListener(labChange, notify)
  return () => window.removeEventListener(labChange, notify)
}
export function useLabSearch() {
  return useSyncExternalStore(
    subscribe,
    () => location.search,
    () => '',
  )
}
export function replaceLabURL(url: URL) {
  if (location.href === url.href) return
  history.replaceState(history.state, '', url)
  window.dispatchEvent(new Event(labChange))
}

export function articleLink(format: string, tab: string, search: string) {
  const query = new URLSearchParams(search)
  query.set('tab', tab)
  return '/formats/' + format + '?' + query
}

// Persist the section when comparing formats. A different encoding needs
// fresh element, bit pattern, scaling recipe and manual sample defaults.
export function switchFormatLink(format: string, tab: string, search: string) {
  const current = new URLSearchParams(search)
  const query = new URLSearchParams({ tab })
  const option = tab === 'scaling' ? 'study' : tab === 'hardware' ? 'cap' : ''
  const value = option && current.get(option)
  if (value) query.set(option, value)
  return '/formats/' + format + '?' + query
}
