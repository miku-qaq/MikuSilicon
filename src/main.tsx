import React, { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeftRight,
  ArrowRight,
  Bookmark,
  CornerDownLeft,
  Menu,
  Monitor,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './style.css'
import { Tooltip } from './Tooltip'
import {
  A,
  D,
  F,
  T,
  entries,
  pages,
  search,
  unique,
  variantOf,
  devices,
  arches,
  formats,
  tools,
  type Entry,
} from './catalog'
import { AppCtx, Empty, Heading, Modal, get, list, navigate, patch, path, read, useApp, write } from './ui'
import { formatTab, precisionTabs } from './precision/hub'
import { revision } from './repro'
import { repository } from './releases'
import Home, { examples } from './Home'
const Benchmarks = lazy(() => import('./Benchmarks'))
const Directory = lazy(() => import('./Directory'))
const Article = lazy(() => import('./Article'))
const Compare = lazy(() => import('./Compare'))
const Wiki = lazy(() => import('./Wiki'))
const Toolkit = lazy(() => import('./Toolkit'))
const nav = [
  ['/', '首页'],
  ['/hardware', '硬件数据库'],
  ['/architectures', '架构图谱'],
  ['/formats', '混合精度'],
  ['/tools', '科研工具'],
  ['/benchmarks', '实测数据'],
  ['/wiki', '技术百科'],
]
function Brand() {
  return (
    <a className="brand" href="/">
      <img width="37" height="34" src="/mark.svg" alt="" />
      MikuSilicon
    </a>
  )
}
function Header({ mode, theme }: { mode: string; theme: (s: string) => void }) {
  const { ids, search } = useApp(),
    [menu, setMenu] = useState('')
  const ref = useRef<HTMLElement>(null)
  const Icon = mode === 'system' ? Monitor : mode === 'dark' ? Moon : Sun
  useEffect(() => {
    const close = () => setMenu('')
    const escapeMenu = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escapeMenu)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escapeMenu)
    }
  }, [])
  const p = path()
  return (
    <header ref={ref}>
      <div className="wrap headerIn">
        <Brand />
        <nav className={menu === 'mobile' ? 'open' : ''}>
          {nav.map(([href, name]) => (
            <a
              href={href}
              key={href}
              className={
                href === '/'
                  ? p === '/'
                    ? 'active'
                    : ''
                  : p.startsWith(href) || (href === '/formats' && p === '/matrix')
                    ? 'active'
                    : ''
              }
              onClick={() => setMenu('')}
            >
              {name}
            </a>
          ))}
        </nav>
        <div className="headActions">
          <button className="icon" aria-label="全局搜索" title="全局搜索 (⌘ K)" onClick={() => search()}>
            <Search />
          </button>
          <a className="icon" aria-label="我的收藏" title="我的收藏" href="/library">
            <Bookmark />
          </a>
          <button
            className="icon"
            title="切换外观"
            aria-label="切换外观"
            onClick={() => setMenu(menu === 'theme' ? '' : 'theme')}
          >
            <Icon />
          </button>
          {menu === 'theme' && (
            <div className="popover themeMenu">
              {[
                ['light', '浅色'],
                ['dark', '深色'],
                ['system', '跟随系统'],
              ].map(([id, n]) => (
                <button
                  className={mode === id ? 'on' : ''}
                  key={id}
                  onClick={() => {
                    theme(id)
                    setMenu('')
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          )}
          <span className="separator" />
          <a className="btn compareLink" href="/compare">
            <ArrowLeftRight />
            对比 <span>{ids.length}</span>
          </a>
          <button
            className="icon hamburger"
            aria-label="导航菜单"
            onClick={() => setMenu(menu === 'mobile' ? '' : 'mobile')}
          >
            {menu === 'mobile' ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
function Footer() {
  return (
    <footer>
      <div className="wrap row between">
        <Brand />
        <small>
          {devices.length} 个硬件变体　/　{arches.length} 个架构条目　/　{formats.length} 种格式
        </small>
        <a href="/about#versions">v{revision}</a>
        <a href="/about">数据来源与更新</a>
        <a href={repository}>GitHub ↗</a>
        <a href="/about#images">插图说明</a>
      </div>
    </footer>
  )
}
function SearchDialog({ initial, close }: { initial: string; close: () => void }) {
  const [q, set] = useState(initial),
    [pos, select] = useState(0)
  const input = useRef<HTMLInputElement>(null),
    ref = useRef<HTMLDialogElement>(null)
  const found = q.trim()
    ? search(q)
    : [...read<string[]>('recent', []).slice(0, 5), '/hardware/b200', '/formats/nvfp4', '/tools/roofline']
        .filter((s, i, a) => a.indexOf(s) === i)
        .map((s) => entries.find((e) => e.href === s)!)
        .filter(Boolean)
  const groups = unique(found.map((e) => e.kind)).map((k) => found.filter((e) => e.kind === k))
  const all = groups.flat(),
    url = '/search?q=' + encodeURIComponent(q)
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    input.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
    }
  }, [])
  useEffect(() => {
    document.getElementById('hit' + pos)?.scrollIntoView({ block: 'nearest' })
  }, [pos, q])
  return (
    <dialog
      ref={ref}
      className="searchDialog"
      onCancel={close}
      aria-label="全局搜索"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <div className="searchInput">
          <Search />
          <input
            ref={input}
            placeholder="搜索型号、架构、格式与技术词条"
            aria-label="搜索型号"
            value={q}
            onChange={(e) => {
              set(e.target.value)
              select(0)
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return
              if (e.key === 'Enter') {
                e.preventDefault()
                navigate(all[pos]?.href || url)
              }
              if (e.key.startsWith('Arrow') && ['ArrowDown', 'ArrowUp'].includes(e.key) && all.length) {
                e.preventDefault()
                select((pos + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length)
              }
            }}
          />
          <button className="icon" onClick={close} aria-label="关闭搜索">
            <X />
          </button>
        </div>
        <div className="hits">
          {!q && (
            <div className="examples">
              试试
              {examples.map((x) => (
                <button
                  key={x}
                  onClick={() => {
                    set(x)
                    select(0)
                    input.current?.focus()
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
          )}
          {groups.map((group) => (
            <section key={group[0].kind}>
              <small>{group[0].kind}</small>
              {group.map((e) => {
                const i = all.indexOf(e)
                return (
                  <a
                    key={e.href}
                    id={'hit' + i}
                    href={e.href}
                    className={i === pos ? 'highlight' : ''}
                    onPointerMove={() => select(i)}
                  >
                    <span>
                      {e.name}
                      <small>{e.desc}</small>
                    </span>
                    {i === pos && <CornerDownLeft />}
                  </a>
                )
              })}
            </section>
          ))}
          {!all.length && <Empty text="未找到相关词条">试试型号的一部分，或切换中英文名称</Empty>}
        </div>
        <div className="searchFoot">
          <span>↑ ↓ 选择　↵ 打开　Esc 关闭</span>
          <a href={url}>
            全部结果 <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </dialog>
  )
}
function List({ items }: { items: Entry[] }) {
  return items.length ? (
    <div className="resultList">
      {items.map((e) => (
        <a href={e.href} key={e.href}>
          <small>
            {e.kind}　/　{e.desc}
          </small>
          <h3>{e.name}</h3>
          <p>{e.summary}</p>
        </a>
      ))}
    </div>
  ) : (
    <Empty />
  )
}
function Library() {
  const { stars, search: open } = useApp()
  if (path() === '/search')
    return (
      <>
        <Heading title="全文检索">
          <button className="btn" onClick={() => open(get('q'))}>
            <Search />
            {get('q') || '搜索'}
          </button>
        </Heading>
        <List items={search(get('q'), true)} />
      </>
    )
  return (
    <>
      <Heading title="我的资料库" description="收藏与浏览记录保存在当前浏览器。" />
      <h2>收藏</h2>
      <List items={entries.filter((x) => stars.includes(x.href.split('/').pop()!))} />
      <h2>最近浏览</h2>
      <List
        items={read<string[]>('recent', [])
          .map((s) => entries.find((e) => e.href === s)!)
          .filter(Boolean)}
      />
    </>
  )
}
function Content() {
  const [, section, id] = path().split('/')
  if (section === 'hardware' && D[id]) return <Article d={D[id]} />
  if (path() === '/hardware' || path() === '/matrix') return <Directory />
  if (path() === '/benchmarks') return <Benchmarks />
  if (section === 'compare') return <Compare />
  if (section === 'tools' && (!id || tools.some((t) => t[0] === id))) return <Toolkit id={id} />
  if (
    ['formats', 'architectures', 'wiki', 'about'].includes(section) &&
    (!id || (section === 'formats' ? F : section === 'architectures' ? A : T)[id])
  )
    return <Wiki section={section} id={id} />
  if (section === 'library' || section === 'search') return <Library />
  return (
    <Empty text="此词条不存在或地址已变更">
      <a href="/">返回首页</a>
    </Empty>
  )
}
class Boundary extends React.Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <Empty text="内容未能载入">
        <button className="btn" onClick={() => location.reload()}>
          重新加载
        </button>
        <a className="btn" href="/">
          返回首页
        </a>
      </Empty>
    ) : (
      this.props.children
    )
  }
}
function App() {
  const [rev, refresh] = useState(0)
  const [ids, idsState] = useState(() => read<string[]>('ids', []).filter((i) => D[i]))
  const [stars, starState] = useState(() => read<string[]>('stars', []))
  const [mode, setMode] = useState(document.documentElement.dataset.theme || 'system')
  useLayoutEffect(() => {
    const media = matchMedia('(prefers-color-scheme:dark)')
    function sync() {
      document.documentElement.dataset.theme = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode
    }
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [mode])
  const [modal, show] = useState<{ title: string; node: ReactNode } | null>(null)
  const [query, open] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const p = path()
  function setIds(a: string[]) {
    idsState(a)
    write('ids', a)
  }
  useLayoutEffect(() => {
    const entry = entries.find((e) => e.href === p)
    document.querySelector('link[rel=canonical]')?.setAttribute('href', location.origin + p)
    const currentTab = p === '/formats' ? formatTab(get('tab')) : 'index'
    const tool = currentTab === 'index' ? undefined : precisionTabs.find((t) => t.id === currentTab)
    const pageTitle = entry ? [entry.name, entry.desc].join(' · ') : pages[p] || '未找到'
    document.title = (tool ? tool.title + ' · 混合精度' : pageTitle) + ' · MikuSilicon'
    document
      .querySelector('meta[name=description]')
      ?.setAttribute(
        'content',
        entry?.summary || 'AI 硬件与计算架构百科，查询硬件、混合精度、科研工具和原始技术资料。',
      )
    if (entry) write('recent', unique([p, ...read<string[]>('recent', [])]).slice(0, 24))
    if (p === '/compare' && paramsHasIds()) setIds(unique(list('ids').filter((i) => D[i])).slice(0, 6))
    let handle = 0,
      frames = 0
    function restore() {
      const anchor = !history.state?.y && location.hash && document.getElementById(location.hash.slice(1))
      if (anchor) anchor.scrollIntoView()
      else scrollTo(0, history.state?.y || 0)
      if (
        ++frames < 45 &&
        ((!history.state?.y && location.hash && !anchor) || (history.state?.y || 0) > scrollY + 1)
      )
        handle = requestAnimationFrame(restore)
    }
    restore()
    return () => cancelAnimationFrame(handle)
  }, [rev])
  useEffect(() => {
    history.scrollRestoration = 'manual'
    let timer: number
    function update() {
      show(null)
      open(null)
      refresh((v) => v + 1)
    }
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        show(null)
        open('')
      }
    }
    function click(e: MouseEvent) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element)?.closest('a')
      if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin) return
      e.preventDefault()
      if (
        link.pathname === location.pathname &&
        path().startsWith('/formats/') &&
        new URL(link.href).searchParams.has('tab')
      ) {
        patch(Object.fromEntries(new URL(link.href).searchParams), false, false)
      } else navigate(link.href)
    }
    function message(e: Event) {
      setNotice((e as CustomEvent).detail)
      clearTimeout(timer)
      timer = window.setTimeout(() => setNotice(''), 2100)
    }
    function save() {
      history.replaceState({ ...history.state, y: scrollY }, '', location.href)
    }
    window.addEventListener('notice', message)
    window.addEventListener('route', update)
    window.addEventListener('popstate', update)
    window.addEventListener('pagehide', save)
    document.addEventListener('keydown', key)
    document.addEventListener('click', click)
    return () => {
      window.removeEventListener('notice', message)
      window.removeEventListener('route', update)
      window.removeEventListener('popstate', update)
      window.removeEventListener('pagehide', save)
      document.removeEventListener('keydown', key)
      document.removeEventListener('click', click)
    }
  }, [])
  return (
    <AppCtx.Provider
      value={{
        ids,
        setIds,
        stars,
        setStars: (a) => {
          starState(a)
          write('stars', a)
        },
        open: (title, node) => show({ title, node }),
        search: (s) => open(s || ''),
      }}
    >
      <Header
        key={p}
        mode={mode}
        theme={(s) => {
          document.documentElement.dataset.theme = s
          setMode(s)
          try {
            localStorage.setItem('ms:theme', s)
          } catch {}
        }}
      />
      <main className={p === '/' ? '' : 'wrap content'}>
        <Boundary key={p}>
          <Suspense fallback={<p className="loading">载入词条与数据…</p>}>
            {p === '/' ? <Home /> : <Content />}
          </Suspense>
        </Boundary>
      </main>
      <Footer />
      {ids.length > 0 && p !== '/compare' && (
        <div className="tray">
          {ids.map((id) => (
            <button
              key={id}
              title={'移除 ' + variantOf(D[id])}
              onClick={() => setIds(ids.filter((x) => x !== id))}
            >
              {D[id].name}
              {ids.filter((i) => D[i].name === D[id].name).length > 1 ? ' · ' + D[id].variant : ''}
              <X />
            </button>
          ))}
          <a className="btn primary" href="/compare">
            <ArrowLeftRight />
            对比 ({ids.length}/6)
          </a>
        </div>
      )}
      {modal && (
        <Modal title={modal.title} close={() => show(null)}>
          {modal.node}
        </Modal>
      )}
      {query !== null && <SearchDialog initial={query} close={() => open(null)} />}
      <Tooltip />
      <div aria-live="polite" className={notice ? 'toast show' : 'toast'}>
        {notice}
      </div>
    </AppCtx.Provider>
  )
}
function paramsHasIds() {
  return new URLSearchParams(location.search).has('ids')
}
createRoot(document.getElementById('root')!).render(<App />)
