import { useEffect, useRef } from 'react'

// A single preview for dense tables. Touch and Enter open the full dialog.
export function Tooltip() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current!
    let timer: number
    let current: HTMLElement | null = null
    const dismiss = () => {
      window.clearTimeout(timer)
      current?.removeAttribute('aria-describedby')
      current = null
      box.hidden = true
    }
    function reveal(e: Event) {
      if (e instanceof PointerEvent && e.pointerType !== 'mouse') return
      const el = (e.target as HTMLElement)?.closest<HTMLElement>('[data-tip]')
      if (!el || current === el) return
      dismiss()
      current = el
      timer = window.setTimeout(
        () => {
          if (current !== el || !el.isConnected || document.querySelector('dialog[open]')) return
          el.setAttribute('aria-describedby', 'quick-tip')
          box.textContent = el.dataset.tip || ''
          box.hidden = false
          const r = el.getBoundingClientRect(),
            w = box.offsetWidth,
            h = box.offsetHeight
          box.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.x + r.width / 2 - w / 2)) + 'px'
          box.style.top = (r.y > h + 18 ? r.y - h - 9 : Math.min(innerHeight - h - 8, r.bottom + 9)) + 'px'
        },
        e.type === 'focusin' ? 70 : 320,
      )
    }
    function leave(e: Event) {
      if (e.target instanceof Element && current?.contains(e.target)) dismiss()
    }
    const handlers: [string, (e: Event) => void][] = [
      ['pointerover', reveal],
      ['focusin', reveal],
      ['pointerout', leave],
      ['focusout', leave],
      ['scroll', dismiss],
      ['pointerdown', dismiss],
      ['keydown', dismiss],
    ]
    handlers.forEach(([k, f]) => document.addEventListener(k, f, true))
    return () => {
      dismiss()
      handlers.forEach(([k, f]) => document.removeEventListener(k, f, true))
    }
  }, [])
  return <div ref={ref} hidden role="tooltip" id="quick-tip" />
}
