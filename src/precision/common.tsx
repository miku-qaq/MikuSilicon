import { useState, type ReactNode } from 'react'
import { ArrowUpRight, Check, Link2, RotateCcw } from 'lucide-react'
import { formats } from './index'
import { schemes } from './specs'
import { articleLink, replaceLabURL, useLabSearch } from './labLocation'
import type { Quantized, Point } from './quantize'

export const labels = Object.fromEntries(formats.map((f) => [f.id, f.name]))
export function num(x: number | undefined, precision = 7) {
  if (x === undefined) return '—'
  if (Object.is(x, -0)) return '−0'
  if (!Number.isFinite(x)) return Number.isNaN(x) ? 'NaN' : x > 0 ? '+∞' : '−∞'
  return String(Number(x.toPrecision(precision)))
}
export function pick<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback
}
export function useLab(defaults: Record<string, string>) {
  const q = new URLSearchParams(useLabSearch())
  const state = Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [
      key,
      q.get('lab_' + key)?.slice(0, key === 'data' ? 2400 : 120) ?? value,
    ]),
  )
  function update(patch: Record<string, string>) {
    const url = new URL(window.location.href)
    const next = { ...state, ...patch }
    for (const key of Object.keys(defaults)) {
      if (next[key] === defaults[key]) url.searchParams.delete('lab_' + key)
      else url.searchParams.set('lab_' + key, next[key])
    }
    // A previous manual bit flip no longer describes a changed element format.
    if (next.element !== state.element) url.searchParams.delete('lab_bits')
    replaceLabURL(url)
  }
  return { state, update, reset: () => update(defaults) }
}
export function Header({
  title,
  reset,
  manual = false,
}: {
  title: string
  reset: () => void
  manual?: boolean
}) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setStatus('已复制实验链接')
    } catch {
      setStatus('可在地址栏复制当前链接')
    }
    setTimeout(() => setStatus(''), 3200)
  }
  return (
    <div className="pl-head">
      <h2>{title}</h2>
      <span className="pl-grow" />
      {manual && <small>链接含手动输入的数据</small>}
      <button className="pl-action" onClick={reset}>
        <RotateCcw />
        重置
      </button>
      <button className="pl-action" onClick={copy} aria-live="polite">
        {status ? <Check /> : <Link2 />}
        {status || '复制实验链接'}
      </button>
    </div>
  )
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="pl-field">
      <span>{label}</span>
      {children}
    </label>
  )
}
export function Grid({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="pl-grid" style={{ '--pl-count': items.length } as React.CSSProperties}>
      {items.map(([title, value]) => (
        <div key={title}>
          <span>{title}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}
export function Group({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: [string, string][]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div className="pl-group" role="group" aria-label={label}>
      {options.map(([id, name]) => (
        <button key={id} aria-pressed={value === id} onClick={() => onChange(id)}>
          {name}
        </button>
      ))}
    </div>
  )
}
export function Elements({
  id,
  value,
  onChange,
}: {
  id: string
  value: string
  onChange: (v: string) => void
}) {
  const def = schemes[id]
  if (!def || def.elements.length < 2) return null
  return (
    <Field label="元素编码">
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {def.elements.map((k) => (
          <option value={k} key={k}>
            {labels[k]}
          </option>
        ))}
      </select>
    </Field>
  )
}
export function Footer({
  id,
  explore = false,
}: {
  id: string
  explore?: boolean | { href: string; title: string }
}) {
  const search = useLabSearch()
  const sameArticle = typeof location !== 'undefined' && location.pathname === '/formats/' + id
  const link = (tab: string) => articleLink(id, tab, sameArticle ? search : '')
  return (
    <div className="pl-footer">
      <a href={'/formats/' + id}>
        阅读 {labels[id]} 定义
        <ArrowUpRight />
      </a>
      {explore && (
        <a href={explore === true ? link('scaling') : explore.href}>
          {explore === true ? '进入分块实验' : explore.title}
          <ArrowUpRight />
        </a>
      )}
      <a href={link('hardware')}>
        查看支持硬件
        <ArrowUpRight />
      </a>
    </div>
  )
}
export function scaleText(q: Quantized, r: Point) {
  const local = num(r.local)
  if (q.scheme === 'nv') return '张量级缩放因子 ' + num(q.global) + ' × 块级缩放因子 ' + local
  if (q.scheme === 'hi') return '块级缩放因子 ' + local + ' × 2^(' + r.micro8 + ' + ' + r.micro4 + ')'
  if (q.scheme === 'mx') return '块级缩放因子 ' + local + (q.recipe.id === 'mxint8' ? ' × 1/64' : '')
  return '缩放因子 ' + local
}
