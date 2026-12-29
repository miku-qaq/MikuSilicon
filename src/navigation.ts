// History entries own the reading position. Keep the position of the page we
// leave via Back in memory: at popstate the browser has already changed state.
type Position = 'keep' | 'tabs' | 'start' | number
type Tables = Record<string, [number, number]>
export type Route = { position: Position; edit?: boolean; tables?: Tables }
const positions = new Map<string, { y: number; tables: Tables }>()
let serial = 0
let current = ''
const nextKey = () => performance.timeOrigin + '/' + ++serial

function entry() {
  if (!history.state?.entry) history.replaceState({ ...history.state, entry: nextKey() }, '')
  return history.state.entry as string
}
// Capture both axes at the moment we leave, even mid-gesture. Writing history
// on every scroll event can exceed Safari's history update limit.
function snapshot() {
  const tables: Tables = {}
  for (const el of document.querySelectorAll<HTMLElement>('[data-scroll-key]')) {
    tables[el.dataset.scrollKey!] = [el.scrollLeft, el.scrollTop]
  }
  return { y: scrollY, tables }
}
// On reload some engines have already copied history.state by pagehide.
// Keep only the current tab's last coordinates, never its URL or input.
const readingKey = 'ms:reading'
function rememberTab() {
  try {
    sessionStorage.setItem(readingKey, JSON.stringify({ entry: current, ...snapshot() }))
  } catch {}
}

export function currentRoute(): Route {
  if (!current && history.state?.entry) {
    try {
      const tab = JSON.parse(sessionStorage.getItem(readingKey) || 'null')
      if (tab?.entry === history.state.entry) return { position: tab.y, tables: tab.tables }
    } catch {}
  }
  const saved = positions.get(history.state?.entry) ?? history.state
  return { position: saved?.y ?? 'start', tables: saved?.tables }
}
export function sectionId(hash = location.hash) {
  try {
    return decodeURIComponent(hash.slice(1))
  } catch {
    return ''
  }
}
function behavior() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
}
function moveToSection(target: HTMLElement) {
  // Match keyboard anchor navigation without letting focus jump ahead of the scroll.
  const focus = target.querySelector<HTMLElement>('h2,h3') ?? target
  if (!focus.hasAttribute('tabindex') && focus.tabIndex < 0) {
    focus.tabIndex = -1
    focus.addEventListener('blur', () => focus.removeAttribute('tabindex'), { once: true })
  }
  focus.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'start', behavior: behavior() })
  // Two short final sections can have exactly the same clamped scroll position.
  window.dispatchEvent(new Event('sectionchange'))
}

function move(url: URL, route: Route, replace = false) {
  const samePage = url.pathname === location.pathname && url.search === location.search
  const target = samePage && url.hash ? document.getElementById(sectionId(url.hash)) : null
  const sameURL = url.href === location.href
  if (!sameURL) {
    if (!replace) {
      history.replaceState({ ...history.state, ...snapshot() }, '')
      current = nextKey()
    }
    const state = replace || (samePage && target) ? history.state : {}
    history[replace ? 'replaceState' : 'pushState'](
      { ...state, entry: current, y: route.position === 'keep' ? scrollY : undefined },
      '',
      url,
    )
    positions.delete(current)
  }
  if (target) {
    moveToSection(target)
    return
  }
  if (sameURL && route.position === 'keep') return
  window.dispatchEvent(new CustomEvent<Route>('route', { detail: route }))
}

export function navigate(url: string, replace = false, stay = false) {
  move(new URL(url, location.href), { position: stay ? 'keep' : 'start' }, replace)
}

export function patch(values: Record<string, unknown>, replace = true, stay = true) {
  const url = new URL(location.href)
  url.hash = ''
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null || value === '' || value === false) url.searchParams.delete(key)
    else url.searchParams.set(key, String(value))
  }
  move(url, { position: stay ? 'keep' : 'start', edit: true }, replace)
}

function click(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey
  )
    return
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null
  if (
    !(link instanceof HTMLAnchorElement) ||
    (link.target && link.target.toLowerCase() !== '_self') ||
    link.hasAttribute('download') ||
    link.origin !== location.origin ||
    link.pathname.startsWith('/api/')
  )
    return
  event.preventDefault()
  const url = new URL(link.href)
  const keep = link.closest('nav.tabs, .toolbar .seg')
  const handoff =
    !keep &&
    url.pathname === location.pathname &&
    url.pathname.startsWith('/formats') &&
    url.searchParams.has('tab') &&
    !url.hash
  move(url, { position: keep ? 'keep' : handoff ? 'tabs' : 'start' })
}

export function listenRoutes(update: (route: Route) => void) {
  const previous = history.scrollRestoration
  history.scrollRestoration = 'manual'
  current = entry()
  function pop() {
    positions.set(current, snapshot())
    current = entry()
    const route = currentRoute()
    positions.delete(current)
    update(route)
  }
  function change(e: Event) {
    update((e as CustomEvent<Route>).detail)
  }
  window.addEventListener('popstate', pop)
  window.addEventListener('pagehide', rememberTab)
  window.addEventListener('route', change)
  document.addEventListener('click', click)
  return () => {
    history.scrollRestoration = previous
    window.removeEventListener('popstate', pop)
    window.removeEventListener('pagehide', rememberTab)
    window.removeEventListener('route', change)
    document.removeEventListener('click', click)
  }
}

// Run when the destination subtree commits, including a lazily loaded page.
export function positionPage({ position, tables }: Route) {
  if (tables) {
    for (const el of document.querySelectorAll<HTMLElement>('[data-scroll-key]')) {
      const point = tables[el.dataset.scrollKey!]
      if (point) el.scrollTo({ left: point[0], top: point[1], behavior: 'instant' })
    }
  }
  if (position === 'keep') return
  if (position === 'tabs') {
    const tabs = document.querySelector('main nav.tabs')
    if (tabs) {
      tabs.scrollIntoView({ block: 'start', behavior: behavior() })
      return
    }
  }
  const target = position === 'start' && location.hash && document.getElementById(sectionId())
  if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' })
  else scrollTo({ left: 0, top: typeof position === 'number' ? position : 0, behavior: 'instant' })
  window.dispatchEvent(new Event('sectionchange'))
}
