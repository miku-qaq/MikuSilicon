import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  ArrowLeftRight,
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  CircuitBoard,
  Copy,
  ExternalLink,
  FileText,
  Plus,
  SearchX,
  X,
} from 'lucide-react'
import { A, S, devices, fmt, levels, supports, unique, variantOf } from './catalog'
import { bibliography, saveText, referenceText } from './cite'
import type { Device, Fact, Support } from './model'

export const params = () => new URLSearchParams(location.search)
export const get = (key: string, def = '') => params().get(key) ?? def
export const list = (key: string) => get(key).split(',').filter(Boolean)
export const path = () => location.pathname.replace(/\/$/, '') || '/'
export function navigate(url: string, replace = false, stay = false) {
  if (!replace) history.replaceState({ ...history.state, y: scrollY }, '', location.href)
  history[replace ? 'replaceState' : 'pushState'](
    { ...(replace ? history.state : {}), y: stay ? scrollY : 0 },
    '',
    url,
  )
  window.dispatchEvent(new Event('route'))
}
export function patch(values: Record<string, unknown>, replace = true, stay = true) {
  const p = params()
  for (const [k, v] of Object.entries(values)) {
    if (v === undefined || v === null || v === '' || v === false) p.delete(k)
    else p.set(k, String(v))
  }
  navigate(path() + (p.size ? '?' + p.toString() : ''), replace, stay)
}
export const toggle = (a: string[], id: string) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id])
export function read<T>(key: string, def: T): T {
  try {
    return JSON.parse(localStorage.getItem('ms:' + key) ?? 'null') ?? def
  } catch {
    return def
  }
}
export function write(key: string, value: unknown) {
  try {
    localStorage.setItem('ms:' + key, JSON.stringify(value))
  } catch {
    notify('本次变更仅在当前页面生效')
  }
}
export const notify = (s: string) => window.dispatchEvent(new CustomEvent('notice', { detail: s }))
export function download(name: string, rows: unknown[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((v) => {
          const s = String(v ?? '')
          return '"' + (/^[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"'
        })
        .join(','),
    )
    .join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export const AppCtx = createContext<{
  ids: string[]
  setIds: (a: string[]) => void
  stars: string[]
  setStars: (a: string[]) => void
  open: (title: string, node: ReactNode) => void
  search: (initial?: string) => void
}>({ ids: [], stars: [], setIds: () => {}, setStars: () => {}, open: () => {}, search: () => {} })
export const useApp = () => useContext(AppCtx)
export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="sheet">
        <div className="row between">
          <h2>{title}</h2>
          <button className="icon" aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function CopyLink({ short = false, makeUrl }: { short?: boolean; makeUrl?: () => string }) {
  const { open } = useApp()
  return (
    <button
      className={short ? 'icon' : 'btn'}
      title="复制链接"
      aria-label="复制链接"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(makeUrl?.() ?? location.href)
          notify('已复制当前链接')
        } catch {
          open(
            '复制当前链接',
            <input
              style={{ width: '100%' }}
              readOnly
              onFocus={(e) => e.target.select()}
              value={makeUrl?.() ?? location.href}
            />,
          )
        }
      }}
    >
      <Copy />
      {!short && '复制链接'}
    </button>
  )
}
export function Star({ id, full = false }: { id: string; full?: boolean }) {
  const { stars, setStars } = useApp(),
    on = stars.includes(id),
    label = on ? '取消收藏' : '收藏'
  return (
    <button
      title={label}
      aria-label={label}
      aria-pressed={on}
      className={(full ? 'btn' : 'icon') + (on ? ' on' : '')}
      onClick={() => {
        setStars(toggle(stars, id))
        notify(on ? '已取消收藏' : '已加入本地收藏')
      }}
    >
      <Bookmark fill={on ? 'currentColor' : 'none'} />
      {full && (on ? '已收藏' : label)}
    </button>
  )
}
export function Add({ d, full = false }: { d: Device; full?: boolean }) {
  const { ids, setIds } = useApp(),
    on = ids.includes(d.id)
  const label = on ? '移出对比' : '加入对比'
  return (
    <button
      title={label}
      aria-label={label + ' ' + variantOf(d)}
      aria-pressed={on}
      className={(full ? 'btn primary' : 'icon add') + (on ? ' on' : '')}
      onClick={() => {
        if (!on && ids.length >= 6) {
          notify('最多对比 6 款，请先移除一款')
          return
        }
        setIds(toggle(ids, d.id))
        notify(d.name + (on ? ' 已移出对比' : ' 已加入对比'))
      }}
    >
      {on ? <Check /> : full ? <ArrowLeftRight /> : <Plus />}
      {full && (on ? '已加入对比' : label)}
    </button>
  )
}
export function Crumb({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="面包屑" className="crumb">
      <a href="/">首页</a>
      {items.map(([text, href], i) => (
        <span key={i}>
          <ChevronRight />
          {href ? <a href={href}>{text}</a> : text}
        </span>
      ))}
    </nav>
  )
}
export function Heading({
  title,
  makeUrl,
  description,
  children,
  parent,
}: {
  title: string
  makeUrl?: () => string
  description?: string
  children?: ReactNode
  parent?: [string, string]
}) {
  return (
    <>
      <Crumb items={[...(parent ? [parent] : []), [title]]} />
      <div className="heading row between">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        <div className="row">
          {children}
          <CopyLink short makeUrl={makeUrl} />
        </div>
      </div>
    </>
  )
}
export function Section({
  title,
  href,
  label = '查看全部',
  children,
}: {
  title: string
  href?: string
  label?: string
  children?: ReactNode
}) {
  return (
    <div className="section row between">
      <h2>{title}</h2>
      {children}
      {href && (
        <a className="more" href={href}>
          {label}
          <ArrowRight />
        </a>
      )}
    </div>
  )
}
export function Empty({ text = '没有匹配的结果', children }: { text?: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <SearchX size={30} />
      <h3>{text}</h3>
      {children}
    </div>
  )
}
export function References({ ids, context }: { ids: string[]; context?: string }) {
  const [health, setHealth] = useState<typeof import('./sourceHealth')>()
  useEffect(() => {
    let active = true
    import('./sourceHealth')
      .then((mod) => {
        if (active) setHealth(mod)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])
  return (
    <div className="sources">
      {ids.length > 0 && (
        <div className="row citeBtns">
          <button
            className="btn"
            onClick={async () => {
              const text = unique(ids)
                .map((i) => S[i])
                .filter(Boolean)
                .map(referenceText)
                .join('\n')
              try {
                await navigator.clipboard.writeText(text)
                notify('已复制引用')
              } catch {
                saveText('MikuSilicon-引用.txt', text)
              }
            }}
          >
            <Copy />
            复制引用
          </button>
          {(['bib', 'ris'] as const).map((ext) => (
            <button
              className="btn"
              key={ext}
              onClick={() =>
                saveText(
                  'MikuSilicon.' + ext,
                  bibliography(
                    unique(ids)
                      .map((i) => S[i])
                      .filter(Boolean),
                    ext,
                  ),
                  ext === 'bib' ? 'application/x-bibtex' : 'application/x-research-info-systems',
                )
              }
            >
              {ext === 'bib' ? 'BibTeX' : 'RIS · Zotero'}
            </button>
          ))}
        </div>
      )}
      {context && <p>{context}</p>}
      {unique(ids)
        .map((id) => S[id])
        .filter(Boolean)
        .map((s) => (
          <article key={s.id}>
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.title} <ExternalLink size={14} />
            </a>
            <div>
              {s.org} · {s.version} {s.kind && ' · ' + s.kind}
            </div>
            <div>{[s.section, s.scope].filter(Boolean).join(' / ')}</div>
            <small>核验于 {s.checked}</small>
            {health?.sourceHealth(s.id) && <small className="healthLine">{health.sourceHealth(s.id)}</small>}
          </article>
        ))}
    </div>
  )
}
export function Ref({ ids, context, full = false }: { ids?: string[]; context?: string; full?: boolean }) {
  const { open } = useApp()
  if (!ids?.length) return null
  return (
    <button
      className={full ? 'btn' : 'ref'}
      data-tip={unique(ids)
        .slice(0, 3)
        .map((id) => S[id]?.org + ' · ' + S[id]?.title)
        .join(' / ')}
      aria-label={'查看来源 ' + (context || '')}
      onClick={() => open('资料来源', <References ids={ids} context={context} />)}
    >
      <FileText />
      {full && '资料来源 ' + unique(ids).length}
    </button>
  )
}
export function Facts({ facts, refs = [], name }: { facts?: Fact[]; refs?: string[]; name?: string }) {
  if (!facts?.length) return <p className="muted">暂无可核实的公开资料</p>
  return (
    <dl className="facts">
      {facts.map((f, i) => (
        <div key={i}>
          <dt>{f.label}</dt>
          <dd>
            {f.value}
            <Ref ids={f.refs || refs} context={[name, f.label, f.value].filter(Boolean).join(' · ')} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
export const display = (value?: number, unit = '') =>
  value === undefined
    ? '待核实'
    : value.toLocaleString('en-US', { maximumFractionDigits: 5 }) + (unit ? ' ' + unit : '')
export function Identity({ d, meta = true }: { d: Device; meta?: boolean }) {
  return (
    <a href={'/hardware/' + d.id} className="identity">
      {d.name}
      {meta && (
        <small>
          {d.vendor} · {d.variant}
        </small>
      )}
    </a>
  )
}
export function visual(d: Device) {
  const s = d.id + ' ' + d.variant
  if (/^(rx-|rtx-4090|rtx-5090|rtx-3090)/.test(s)) return 'axial'
  if (/^(h[128]00-sxm|a[18]00-sxm|v100-sxm|p100-sxm)/.test(s)) return 'die-board'
  if (/^(mi3|mi4|br100)/.test(s)) return 'chiplet'
  if (/^(t4 |l4 |atlas-350|mlu370-x4)/.test(s)) return 'compact'
  if (/laptop|移动版/i.test(s)) return 'package'
  if (/sxm|oam|hbm.*模组|^b[23]00|^mi3/i.test(s)) return 'module'
  if (/rtx-pro-6000-server|^l40|^a[34]0\b|pcie|pci-e/i.test(s) && !/rtx-(a|pro-5000)|titan/i.test(s))
    return 'accelerator'
  if (/^(rtx|titan)/.test(s)) return 'blower'
  return 'package'
}
export function Art({ d }: { d: Device }) {
  const [failed, set] = useState(false)
  const src = visual(d)
  const label = {
    package: '封装',
    'die-board': '计算模组',
    axial: '轴流风扇显卡',
    chiplet: '芯粒封装',
    compact: '紧凑型加速卡',
    module: '加速模组',
    blower: '主动散热板卡',
    accelerator: '被动散热板卡',
  }[src]
  return failed ? (
    <div className="art missing">
      <CircuitBoard /> {d.name}
    </div>
  ) : (
    <img
      loading="lazy"
      className={'art ' + src}
      src={'/' + src + '.webp'}
      onError={() => set(true)}
      alt={label + '形态示意'}
      title={label + '形态示意，非实物照片'}
    />
  )
}
export function Card({ d, date = false, detail = false }: { d: Device; date?: boolean; detail?: boolean }) {
  return (
    <article className="card">
      <div className="cardActions">
        <Star id={d.id} />
        <Add d={d} />
      </div>
      <a className="cardLink" href={'/hardware/' + d.id}>
        <div className="cardPhoto">
          <Art d={d} />
        </div>
        <div className="cardText">
          <small>
            {d.vendor} <i /> {A[d.arch]?.name}
          </small>
          <h3>{d.name}</h3>
          {detail && <small>{d.variant}</small>}
          <div>
            {date
              ? d.date + ' · ' + d.status
              : d.memory
                ? display(d.memory, 'GB') + ' ' + (d.memoryType || '')
                : d.variant}
            {!date && d.power ? '  ·  ' + display(d.power, 'W') : ''}
          </div>
        </div>
      </a>
    </article>
  )
}
export function supportText(s: Support) {
  return [s.detail, s.instruction, s.input, s.acc, s.output, s.scale, s.layout, s.software]
    .filter(Boolean)
    .join(' · ')
}
export function Capability({ d, id }: { d: Device; id: string }) {
  const rows = supports(d, id)
  return (
    <div className="capInfo">
      <p>
        <a href={'/hardware/' + d.id}>{variantOf(d)}</a>　/　<a href={'/formats/' + id}>{fmt(id)}</a>
      </p>
      {!rows.length && (
        <p>尚未核实该变体的 {fmt(id)} 指令与软件路径。不能从相近的格式或同架构的其他产品推定支持。</p>
      )}
      {rows.map((s, i) => (
        <section key={i}>
          <h3>
            {levels[s.level]} {s.operation}
          </h3>
          <p>{s.detail}</p>
          {Object.entries({
            指令: s.instruction,
            输入: s.input,
            累加: s.acc,
            输出: s.output,
            缩放: s.scale,
            布局: s.layout,
            软件: s.software,
          }).map(
            ([k, v]) =>
              v && (
                <p key={k}>
                  <b>{k}　</b>
                  {v}
                </p>
              ),
          )}
          {s.instruction && (
            <p>
              <a href={'/matrix?instruction=' + encodeURIComponent(s.instruction)}>核对使用此指令的硬件 →</a>
            </p>
          )}
          <details>
            <summary>查看依据 · {s.refs.length}</summary>
            <References ids={s.refs} />
          </details>
        </section>
      ))}
      <p>
        <a href={'/formats/' + id + '?tab=hardware'}>反查 {fmt(id)} 硬件 →</a>
      </p>
    </div>
  )
}
export function Cap({
  d,
  id,
  named = false,
  only,
}: {
  d: Device
  id: string
  named?: boolean
  only?: Support
}) {
  const { open } = useApp()
  const rows = only ? [only] : supports(d, id),
    s = rows[0],
    level = s?.level || 'unknown'
  const desc = s ? rows.map(supportText).join(' / ') : '尚无已核实的适用指令或软件路径'
  return (
    <button
      className={'cap ' + level}
      data-tip={desc}
      aria-label={d.name + ' ' + fmt(id) + ' ' + levels[level] + ' ' + desc}
      onClick={() => open('精度能力与条件', <Capability d={d} id={id} />)}
    >
      {named && fmt(id) + ' · '}
      {levels[level]}
      {rows.length > 1 && ' +' + (rows.length - 1)}
    </button>
  )
}
export function SupportList({ d }: { d: Device }) {
  return (
    <div className="stack">
      {d.support.map((s, i) => (
        <div className="supportRow" key={i}>
          <a href={'/formats/' + s.format}>{fmt(s.format)}</a>
          <Cap d={d} id={s.format} only={s} />
          <div>
            {supportText(s)}
            <Ref ids={s.refs} context={variantOf(d) + ' · ' + fmt(s.format)} />
          </div>
        </div>
      ))}
      {!d.support.length && <p>暂缺具体编码与操作路径的证据。</p>}
    </div>
  )
}
export function Toc({ items }: { items: [string, string][] }) {
  const [active, set] = useState(items[0][0])
  useEffect(() => {
    function update() {
      const current = items.filter(
        ([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? 999) < 155,
      )
      set(current.at(-1)?.[0] || items[0][0])
    }
    update()
    window.addEventListener('scroll', update)
    return () => window.removeEventListener('scroll', update)
  }, [items])
  return (
    <aside className="toc">
      <small>本页目录</small>
      {items.map(([id, t]) => (
        <a key={id} href={'#' + id} className={id === active ? 'active' : ''}>
          {t}
        </a>
      ))}
    </aside>
  )
}
export function Related({ items }: { items: Device[] }) {
  return (
    <div className="related">
      {items.map((d) => (
        <div className="row between" key={d.id}>
          <Identity d={d} />
          <Add d={d} />
        </div>
      ))}
    </div>
  )
}
export function PickDevice({
  value,
  change,
  label = '硬件变体',
  options = devices,
  compact = false,
}: {
  compact?: boolean
  value: string
  change: (s: string) => void
  label?: string
  options?: Device[]
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
      {!value && <option value="">选择型号与版本</option>}
      {unique(options.map((d) => d.vendor)).map((v) => (
        <optgroup label={v} key={v}>
          {options
            .filter((d) => d.vendor === v)
            .map((x) => (
              <option key={x.id} value={x.id}>
                {compact ? x.variant : variantOf(x)}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  )
}
