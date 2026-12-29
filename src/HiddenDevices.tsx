import { canCompare } from './catalog'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { EyeOff, Undo2 } from 'lucide-react'
import { D, normalized, variantOf } from './catalog'
import type { Device } from './model'
import { Modal } from './ui'
import './hiddenDevices.css'

const storageKey = 'ms:hiddenDevices'
// One tab, shared by all three views. Blocked storage still permits in-page navigation.
let fallback: Set<string> | undefined
function loadHidden(): Set<string> {
  if (fallback) return fallback
  try {
    const list: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(list)) return new Set(list.filter((id) => typeof id === 'string' && canCompare(id)))
  } catch {}
  return new Set()
}

export function useHiddenDevices() {
  const [hidden, setHidden] = useState(loadHidden)
  const [recent, setRecent] = useState<Device[]>([])
  const dismiss = useCallback(() => setRecent([]), [])
  const focus = useRef<{ selector: string; index: number } | null>(null)

  // When a focused action disappears, keep the keyboard on the next item in the same list.
  useLayoutEffect(() => {
    if (!focus.current) return
    const { selector, index } = focus.current
    focus.current = null
    const buttons = document.querySelectorAll<HTMLButtonElement>(selector)
    const next =
      buttons[Math.min(index, buttons.length - 1)] ??
      document.querySelector<HTMLElement>('.hiddenManager input, .restoreCurrent') ??
      document.querySelector<HTMLElement>('.hiddenTrigger') ??
      document.querySelector<HTMLElement>('.directoryCount strong')
    next?.focus({ preventScroll: true })
  }, [hidden])

  function update(members: Device[], hiding: boolean) {
    const active = document.activeElement
    if (active?.matches(':focus-visible')) {
      const selector = hiding ? '.hideRow' : '.restoreHidden'
      const index = Array.from(document.querySelectorAll(selector)).indexOf(active)
      focus.current = { selector, index: Math.max(0, index) }
    }
    const next = new Set(hidden)
    for (const d of members) {
      if (hiding) next.add(d.id)
      else next.delete(d.id)
    }
    try {
      if (next.size) sessionStorage.setItem(storageKey, JSON.stringify([...next]))
      else sessionStorage.removeItem(storageKey)
      fallback = undefined
    } catch {
      fallback = next
    }
    setHidden(next)
    setRecent(hiding ? members : [])
  }
  return {
    hidden,
    recent,
    dismiss,
    hide: (members: Device[]) => update(members, true),
    restore: (members: Device[]) => update(members, false),
  }
}

type Visibility = ReturnType<typeof useHiddenDevices>

function HiddenDialog({
  devices,
  filtered,
  restore,
  close,
}: {
  devices: Device[]
  filtered: Device[]
  restore: Visibility['restore']
  close: () => void
}) {
  const [query, setQuery] = useState('')
  const matched = new Set(filtered.map((d) => d.id))
  const results = devices.filter((d) => normalized(d.vendor + variantOf(d)).includes(normalized(query)))
  return (
    <Modal title="已隐藏的硬件" close={close}>
      <div className="hiddenManager">
        <p>仅在当前标签页隐藏，刷新后保留。统计和导出会跳过这些变体，分享链接不带隐藏记录。</p>
        <div className="hiddenSummary">
          <span>已隐藏 {devices.length} 个变体</span>
          <button type="button" onClick={() => restore(devices)}>
            恢复全部
          </button>
        </div>
        {(devices.length > 8 || query) && (
          <input
            type="search"
            placeholder="搜索型号、厂商或变体"
            aria-label="搜索已隐藏的硬件"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}
        <ul>
          {results.map((d) => (
            <li key={d.id}>
              <div>
                <strong>{d.name}</strong>
                {!matched.has(d.id) && <span>当前筛选外</span>}
                <small>
                  {d.vendor} · {d.variant}
                </small>
              </div>
              <button
                type="button"
                className="btn restoreHidden"
                aria-label={'恢复 ' + variantOf(d)}
                onClick={() => restore([d])}
              >
                恢复
              </button>
            </li>
          ))}
        </ul>
        {!results.length && <p>没有匹配的隐藏项。</p>}
      </div>
    </Modal>
  )
}

export function HiddenDevices({ visibility, filtered }: { visibility: Visibility; filtered: Device[] }) {
  const { hidden, recent, restore, dismiss } = visibility
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!recent.length) return
    const timeout = window.setTimeout(dismiss, 6500)
    window.addEventListener('notice', dismiss)
    return () => {
      clearTimeout(timeout)
      window.removeEventListener('notice', dismiss)
    }
  }, [recent, dismiss])
  if (!hidden.size) return null
  return (
    <>
      <button
        type="button"
        className="hiddenTrigger"
        aria-haspopup="dialog"
        onClick={() => {
          dismiss()
          setOpen(true)
        }}
      >
        <EyeOff size={15} aria-hidden="true" /> 已隐藏 {hidden.size}
      </button>
      {open && (
        <HiddenDialog
          devices={[...hidden].reverse().map((id) => D[id])}
          filtered={filtered}
          close={() => setOpen(false)}
          restore={(members) => {
            if (members.length === hidden.size) setOpen(false)
            restore(members)
          }}
        />
      )}
      {recent.length > 0 &&
        createPortal(
          <div className="toast show hiddenUndo">
            <span role="status">
              已隐藏{' '}
              {recent.length === 1
                ? variantOf(recent[0])
                : recent[0].name + ' 的 ' + recent.length + ' 个变体'}
            </span>
            <button type="button" onClick={() => restore(recent)}>
              <Undo2 size={16} aria-hidden="true" />
              撤销
            </button>
          </div>,
          document.body,
        )}
    </>
  )
}
