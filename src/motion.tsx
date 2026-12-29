import { Component, type ComponentPropsWithoutRef } from 'react'
import { positionPage, type Route } from './navigation'

// Keep the underline attached to the active link. Its resting position follows
// text, font and viewport changes without a resize listener or a measured width.
export function NavLink({ active, children, ...props }: ComponentPropsWithoutRef<'a'> & { active: boolean }) {
  return (
    <a {...props} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
      {children}
      {active && <span className="navLine" aria-hidden="true" />}
    </a>
  )
}

const reduce =
  typeof window === 'undefined' ? undefined : window.matchMedia?.('(prefers-reduced-motion: reduce)')
const running = new Set<Animation>()
function stopMotion() {
  for (const anim of running) anim.cancel()
  running.clear()
}
function enabled() {
  return !reduce?.matches && typeof Element.prototype.animate === 'function'
}
function play(
  el: HTMLElement,
  id: string,
  frames: Keyframe[],
  duration: number,
  easing = 'cubic-bezier(.22,.8,.24,1)',
) {
  if (!enabled()) return
  for (const old of running) {
    if ((old.effect as KeyframeEffect)?.target === el) old.cancel()
  }
  const animation = el.animate(frames, { id, duration, easing })
  running.add(animation)
  animation.onfinish = animation.oncancel = () => running.delete(animation)
}

export function slideLine(line: HTMLElement, from: DOMRect) {
  if (!enabled()) return
  const to = line.getBoundingClientRect()
  if (!from.width || !to.width) return
  const delta = from.left - to.left
  const scale = from.width / to.width
  const start = 'translateX(' + delta + 'px) scaleX(' + scale + ')'
  const end = 'translateX(0px) scaleX(1)'
  // Crossing a wrapped row: retract and reappear under the destination.
  // Never carry the indicator diagonally across the other labels.
  const dy = from.top - to.top
  if (Math.abs(dy) > 3) {
    const old = 'translate(' + delta + 'px,' + dy + 'px) scaleX(' + scale + ')'
    const center = 'translate(' + (delta + from.width / 2) + 'px,' + dy + 'px) scaleX(0)'
    play(
      line,
      'ms-line',
      [
        { transform: old, opacity: 1, easing: 'ease-in' },
        { transform: center, opacity: 0, offset: 0.34 },
        { transform: 'translateX(50%) scaleX(0)', opacity: 0, offset: 0.35, easing: 'ease-out' },
        { transform: end, opacity: 1 },
      ],
      250,
      'linear',
    )
  } else {
    play(line, 'ms-line', [{ transform: start }, { transform: end }], 280)
  }
}

export function animatePanel(el: HTMLElement, direction: number) {
  const x = el.classList.contains('scrollTable') ? 0 : Math.sign(direction) * 9
  play(
    el,
    'ms-panel',
    [
      { opacity: 0.48, transform: 'translateX(' + x + 'px)' },
      { opacity: 1, transform: 'none' },
    ],
    190,
  )
}

function mark(selector: string) {
  const line = document.querySelector<HTMLElement>(selector + ' a.active .navLine')
  const nav = line?.closest('nav')
  if (!line || !nav) return
  const rect = line.getBoundingClientRect()
  const origin = nav.getBoundingClientRect()
  return { line, nav, rect, origin, index: Array.from(nav.children).indexOf(line.parentElement!) }
}
type Mark = ReturnType<typeof mark>
function transfer(before: Mark, after: Mark) {
  if (!before || !after || before.nav.className !== after.nav.className || before.index === after.index)
    return 0
  // The shared precision menu and the tools menu can be replaced as a whole.
  // Match their local coordinates, independent of page scrolling or title height.
  const { x, y, width, height } = before.rect
  slideLine(
    after.line,
    new DOMRect(x + after.origin.x - before.origin.x, y + after.origin.y - before.origin.y, width, height),
  )
  return after.index - before.index
}

function reveal(selector: string, direction: number) {
  const visible = []
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    const box = el.getBoundingClientRect()
    if (box.top >= innerHeight) break
    if (box.bottom > 0 && box.height) visible.push(el)
  }
  for (const el of visible) animatePanel(el, direction)
}

type LocationProps = { route: Route; page: string; view: string }
type Previous = { header: Mark; tabs: Mark } | null

// React's pre-commit snapshot reads the actual in-flight line, even when a
// lazy route replaces the nav or the user selects several tabs in succession.
export class RouteMotion extends Component<LocationProps, {}, Previous> {
  componentDidMount() {
    positionPage(this.props.route)
    reduce?.addEventListener('change', stopMotion)
  }
  componentWillUnmount() {
    reduce?.removeEventListener('change', stopMotion)
    stopMotion()
  }
  getSnapshotBeforeUpdate(prev: LocationProps): Previous {
    const { route, page } = this.props
    if (prev.route === route || !enabled() || (route.edit && prev.page === page)) return null
    return { header: prev.page === page ? undefined : mark('header nav'), tabs: mark('main nav.tabs') }
  }
  componentDidUpdate(prev: LocationProps, _state: unknown, before: Previous) {
    const { route, page, view } = this.props
    if (prev.route === route) return
    positionPage(route)
    if (!enabled()) return
    if (before) {
      if (before.header) transfer(before.header, mark('header nav'))
      const direction = before.tabs && transfer(before.tabs, mark('main nav.tabs'))
      if (direction) {
        reveal('main nav.tabs ~ *', direction)
        return
      }
    }
    if (prev.page !== page) {
      play(
        document.querySelector('main')!,
        'ms-page',
        [
          { opacity: 0.6, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'none' },
        ],
        210,
      )
    } else if (view !== prev.view) {
      if (page === '/hardware') reveal('main > .cards, main > .scrollTable', view === 'grid' ? 1 : -1)
      if (page === '/architectures') reveal('main > .archLine', view === 'tree' ? 1 : -1)
      if (page === '/compare') reveal('.cmpStats', 0)
    }
  }
  render() {
    return null
  }
}
