import { hygonIndex, OverviewLinks } from './Overview'
import { NavLink } from './motion'
import { Cap } from './Capability'
import { formatTab, precisionTabs } from './precision/hub'
import { articleLink, switchFormatLink, useLabSearch } from './precision/labLocation'
import { FormatDiagram, encodingRows } from './precision/FormatDiagram'
import { releases } from './releases'
import { repository, revision } from './repro'
import { ArchitectureMap, CrossIndex } from './Relations'
import { lazy, useState } from 'react'
import { ArrowRight, ArrowUpRight, Layers } from 'lucide-react'
import {
  A,
  F,
  T,
  arches,
  checked,
  products as devices,
  plans,
  formats,
  fmt,
  available,
  families,
  levels,
  sources,
  terms,
  changes,
  unique,
  datesort,
  supports,
  normalized,
} from './catalog'
import {
  Add,
  CopyLink,
  Crumb,
  Empty,
  Facts,
  Heading,
  Identity,
  Ref,
  References,
  Section,
  Star,
  Toc,
  get,
  navigate,
  patch,
} from './ui'
import type { Arch, Device, Format } from './model'
const Labs = lazy(() => import('./precision/Labs'))
export function FormatNav({ matrix = false }: { matrix?: boolean }) {
  const active = matrix ? 'matrix' : formatTab(get('tab'))
  const search = useLabSearch()
  return (
    <nav className="tabs precisionTabs" aria-label="混合精度导航">
      {precisionTabs.map(({ id, title, href }) => (
        <NavLink
          key={id}
          active={active === id}
          href={active === id && (id === 'scaling' || id === 'distribution') ? '/formats' + search : href}
          onClick={
            active === id && (id === 'scaling' || id === 'distribution')
              ? (event) => {
                  // Keep the current lab URL intact when its own tab is tapped again.
                  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
                    event.preventDefault()
                }
              : undefined
          }
        >
          {title}
        </NavLink>
      ))}
    </nav>
  )
}
function FormatIndex() {
  const tab = formatTab(get('tab'))
  const descriptions = {
    index: '从元素编码到张量缩放，逐一查阅数值性质、存储开销和实现条件。',
    distribution: '选择基准格式，在同一条数轴上比较可表示值、相邻间隔和舍入误差。',
    scaling: '比较不同方案的量化误差，也可以导入张量，分析误差传播和逐层敏感性。',
  }
  const selected = get('format')
  const base = formats.some((f) => f.id === selected) ? selected : 'e2m1'
  const format = tab === 'scaling' ? 'nvfp4' : base
  return (
    <>
      <Heading title="混合精度" description={descriptions[tab]} />
      <FormatNav />
      {tab === 'index' ? <FormatList /> : <Labs key={tab + format} format={format} tab={tab} standalone />}
    </>
  )
}
function FormatList() {
  return (
    <div className="reader">
      <Toc items={families.map((k, i) => ['family' + i, k])} />
      <div>
        {families.map((k, i) => (
          <section id={'family' + i} key={k}>
            <Section title={k} />
            <div className="formatIndex">
              {formats
                .filter((f) => f.family === k)
                .map((f) => (
                  <a key={f.id} href={'/formats/' + f.id}>
                    <div className="row between">
                      <h3>{f.name}</h3>
                      <small>
                        {f.bits} bit {f.block && ' / ' + f.block + ' 元素一块'}
                      </small>
                    </div>
                    <p>{f.summary}</p>
                  </a>
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
export function Reverse({ id }: { id: string }) {
  const lev = get('cap'),
    rows = devices.filter((d) => supports(d, id).some((s) => (lev ? s.level === lev : available(s))))
  return (
    <section>
      <div className="section row between">
        <h2>
          {fmt(id)} 支持硬件 · {rows.length}
        </h2>
        <div className="row">
          <select aria-label="能力" value={lev} onChange={(e) => patch({ cap: e.target.value })}>
            <option value="">有证据的操作</option>
            {Object.entries(levels)
              .filter(([k]) => k !== 'no' && k !== 'unknown')
              .map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
          </select>
          <a className="btn" href={'/hardware?formats=' + id + '&level=' + lev}>
            继续筛选 <ArrowRight />
          </a>
        </div>
      </div>
      <p className="muted">
        仅收录有对应操作证据的变体。点击标签查看指令、适用条件和来源，未列出不代表不支持。
      </p>
      {rows.map((d) => (
        <div className="reverse" key={d.id}>
          <Identity d={d} />
          <Cap d={d} id={id} only={supports(d, id).find((s) => s.level === lev)} />
          <div>
            {supports(d, id)
              .filter((s) => (lev ? s.level === lev : available(s)))
              .map((s, i) => (
                <p key={i}>
                  {s.detail} {s.instruction}
                  <Ref ids={s.refs} />
                </p>
              ))}
          </div>
          <Add d={d} />
        </div>
      ))}
      {!rows.length && (
        <Empty text="该条件下没有已核实的硬件">
          <a href={'/matrix?formats=' + id}>在矩阵中查看全部状态 →</a>
        </Empty>
      )}
    </section>
  )
}
const articleTabs = [
  ['definition', '定义与编码'],
  ['encoder', '浮点编码器'],
  ['distribution', '数值分布'],
  ['scaling', '分块缩放实验'],
  ['hardware', '支持硬件'],
] as const
function FormatTabs({ format, active }: { format: string; active: string }) {
  const search = useLabSearch()
  return (
    <nav className="tabs labTabs" aria-label="格式详情">
      {articleTabs.map(([key, title]) => (
        <NavLink key={key} active={active === key} href={articleLink(format, key, search)}>
          {title}
        </NavLink>
      ))}
    </nav>
  )
}
function FormatArticle({ f }: { f: Format }) {
  const { widthFact, facts } = encodingRows(f)
  const tab = articleTabs.find(([id]) => get('tab') === id)?.[0] ?? 'definition'
  return (
    <>
      <Crumb
        items={[
          ['混合精度', '/formats'],
          [f.family, '/formats#family' + families.indexOf(f.family)],
          [f.name],
        ]}
      />
      <div className="heading row between">
        <div>
          <div className="eyebrow">
            {f.family}　/　{f.bits} BIT {f.block && ' · BLOCK ' + f.block}
          </div>
          <h1>{f.name}</h1>
        </div>
        <div className="row">
          <select
            aria-label="切换格式"
            value={f.id}
            onChange={(e) => navigate(switchFormatLink(e.target.value, tab, location.search), false, true)}
          >
            {formats.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
          <Star id={f.id} />
          <Ref ids={f.refs} full context={f.name} />
          <CopyLink short />
        </div>
      </div>
      <p className="lead">{f.summary}</p>
      <FormatTabs format={f.id} active={tab} />
      {tab === 'definition' ? (
        <div className="reader">
          <Toc
            items={Object.entries({
              origin: '来源与定义',
              encoding: '编码细节',
              properties: '数值性质',
              scaling: '缩放与开销',
              uses: '典型应用',
            })}
          />
          <div className="prose">
            <section id="origin">
              <h2>来源与定义</h2>
              <p>
                {f.origin}
                <Ref ids={f.refs} />
              </p>
              {f.aliases?.length ? <p>别名　{f.aliases.join('、')}</p> : null}
              {f.element && (
                <p>
                  关联元素编码　<a href={'/formats/' + f.element}>{fmt(f.element)}</a>
                  {f.id === 'mxfp8' && (
                    <>
                      、<a href="/formats/e5m2">E5M2</a>
                    </>
                  )}
                  {f.id === 'mxfp6' && (
                    <>
                      、<a href="/formats/e2m3">E2M3</a>
                    </>
                  )}
                </p>
              )}
            </section>
            {(['encoding', 'properties', 'scaling', 'applications'] as const).map((k, i) => (
              <section key={k} id={i === 3 ? 'uses' : k}>
                <h2>{['编码细节', '数值性质', '缩放与开销', '典型应用'][i]}</h2>
                {k === 'encoding' && (
                  <FormatDiagram
                    format={f}
                    source={
                      widthFact && (
                        <Ref
                          ids={widthFact.refs || f.refs}
                          context={[f.name, widthFact.label, widthFact.value].join(' · ')}
                        />
                      )
                    }
                  />
                )}
                <Facts facts={k === 'encoding' ? facts : f[k]} refs={f.refs} name={f.name} />
              </section>
            ))}
            <div className="row">
              <a className="btn primary" href={'?tab=hardware'}>
                查看支持硬件 <ArrowRight />
              </a>
              <a className="btn" href={'/tools/storage?format=' + f.id}>
                估算存储开销
              </a>
            </div>
          </div>
        </div>
      ) : tab === 'hardware' ? (
        <Reverse id={f.id} />
      ) : (
        <>
          <Labs key={f.id + tab} format={f.id} tab={tab} />
          <Section title="继续探索" href={'?tab=hardware'} label={'反查 ' + f.name + ' 硬件'} />
        </>
      )}
    </>
  )
}
function FamilyTree({ a, rows }: { a: Arch; rows: Device[] }) {
  return (
    <div className="tree">
      <a href={'/architectures/' + a.id}>
        <Layers />
        {a.name}
      </a>
      <div>
        {unique(rows.map((d) => d.chip || '芯片代号待核实')).map((ch) => (
          <div key={ch}>
            <span>
              {ch === '芯片代号待核实' ? ch : <a href={'/hardware?chip=' + encodeURIComponent(ch)}>{ch} →</a>}
            </span>
            <div>
              {rows
                .filter((d) => (d.chip || '芯片代号待核实') === ch)
                .map((d) => (
                  <a href={'/hardware/' + d.id} key={d.id}>
                    {d.name} <small>{d.variant}</small>
                  </a>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
function ArchArticle({ a }: { a: Arch }) {
  const rows = devices.filter((d) => d.arch === a.id)
  const next = arches.filter((x) => x.previous === a.id)
  const fs = unique(rows.flatMap((d) => d.support.filter(available).map((s) => s.format)))
  return (
    <>
      <Heading
        title={a.name}
        parent={['架构图谱', '/architectures']}
        description={a.vendor + '　/　' + (a.date || '时间待核实')}
      >
        <Ref ids={a.refs} full context={a.name} />
        <Star id={a.id} />
      </Heading>
      <p className="lead">{a.summary}</p>
      <div className="row">
        <OverviewLinks arch={a.id} />
        {a.vendor === '海光' && <a href={hygonIndex}>深算各代与型号 →</a>}
        {plans.some((d) => d.arch === a.id) && <a href={'/hardware?scope=plan&arch=' + a.id}>预告与规划 →</a>}
      </div>
      <div className="reader">
        <Toc
          items={Object.entries({
            diagram: '架构框图',
            difference: '代际变化',
            precision: '数值格式',
            family: '芯片与产品',
          })}
        />
        <div className="prose">
          <section id="diagram">
            <h2>架构框图</h2>
            <p className="muted">功能层级示意 · 具体配置以各芯片和产品为准</p>
            <ArchitectureMap a={a} key={a.id} />
            {a.notes && <Facts facts={a.notes} refs={a.refs} />}
          </section>
          <section id="difference">
            <h2>代际变化</h2>
            <p>
              {a.change}
              <Ref ids={a.refs} />
            </p>
            <div className="row">
              {a.previous && A[a.previous] && (
                <a className="btn" href={'/architectures/' + a.previous}>
                  ← {A[a.previous].name}
                </a>
              )}
              {next.map((x) => (
                <a key={x.id} className="btn" href={'/architectures/' + x.id}>
                  {x.name} →
                </a>
              ))}
            </div>
          </section>
          <section id="precision">
            <h2>关联数值格式</h2>
            <p>以下格式在至少一个关联变体上有操作记录，具体支持层级需按型号核对。</p>
            <div className="row">
              {fs.map((id) => (
                <a className="chip" key={id} href={'/formats/' + id}>
                  {fmt(id)}
                </a>
              ))}
              {!fs.length && '具体操作与编码尚待核实。'}
              {!!rows.length && <a href={'/matrix?arch=' + a.id}>按变体查看矩阵 →</a>}
            </div>
          </section>
          <section id="family">
            <h2>芯片与产品</h2>
            {rows.length ? <FamilyTree a={a} rows={rows} /> : <p>暂无已核实的产品变体。</p>}
          </section>
        </div>
      </div>
    </>
  )
}
function Architectures() {
  const vendor = get('vendor'),
    era = get('era'),
    tree = get('view') === 'tree'
  const rows = arches
    .filter((a) => (!vendor || vendor === a.vendor) && (!era || (a.date?.slice(0, 3) || 'na') === era))
    .sort(datesort)
  return (
    <>
      <Heading title="架构图谱" description="按架构公开时间浏览计算单元的演进，沿芯片找到具体产品变体。">
        <a className="btn" href="/targets">
          编译目标 →
        </a>
      </Heading>
      <div className="row between archFilters">
        <div className="seg" role="group" aria-label="架构视图">
          <button aria-pressed={!tree} className={!tree ? 'on' : ''} onClick={() => patch({ view: '' })}>
            发展时间线
          </button>
          <button aria-pressed={tree} className={tree ? 'on' : ''} onClick={() => patch({ view: 'tree' })}>
            家族关系图
          </button>
        </div>
        <div className="row">
          <select aria-label="厂商" value={vendor} onChange={(e) => patch({ vendor: e.target.value })}>
            <option value="">全部厂商</option>
            {unique(arches.map((a) => a.vendor)).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select aria-label="年代" value={era} onChange={(e) => patch({ era: e.target.value })}>
            <option value="">全部年代</option>
            {unique(arches.map((a) => a.date?.slice(0, 3) || 'na'))
              .sort()
              .map((x) => (
                <option value={x} key={x}>
                  {x === 'na' ? '日期待核实' : x + '0 年代'}
                </option>
              ))}
          </select>
        </div>
      </div>
      {vendor === '海光' && (
        <p>
          <a href={hygonIndex}>海光深算 · 代际概览与型号归属 →</a>
        </p>
      )}
      {!rows.length && (
        <Empty>
          <a href="/architectures">重置筛选</a>
        </Empty>
      )}
      {rows.map((a) => (
        <article className="archLine" key={a.id}>
          <div>
            <strong>{a.date || '待核实'}</strong>
            <small>{a.vendor}</small>
          </div>
          {tree ? (
            <FamilyTree a={a} rows={devices.filter((d) => d.arch === a.id)} />
          ) : (
            <div>
              <h2>
                <a href={'/architectures/' + a.id}>
                  {a.name} <ArrowUpRight size={18} />
                </a>
              </h2>
              <p>{a.summary}</p>
              <div className="row">
                <OverviewLinks arch={a.id} />
                {plans.some((d) => d.arch === a.id) && (
                  <a href={'/hardware?scope=plan&arch=' + a.id}>预告与规划 →</a>
                )}
                {devices
                  .filter((d) => d.arch === a.id)
                  .slice(0, 4)
                  .map((d) => (
                    <a className="chip" title={d.variant} href={'/hardware/' + d.id} key={d.id}>
                      {d.name}
                      {devices.filter((x) => x.name === d.name).length > 1 ? ' · ' + d.variant : ''}
                    </a>
                  ))}
                <Ref ids={a.refs} />
              </div>
            </div>
          )}
        </article>
      ))}
    </>
  )
}
function About() {
  const [q, set] = useState('')
  const matches = sources.filter((s) => normalized(Object.values(s).join(' ')).includes(normalized(q)))
  return (
    <>
      <Heading
        title="资料与更新"
        description={'本版核验批次 ' + checked + ' · ' + sources.length + ' 份来源记录'}
      />
      <div className="reader">
        <Toc
          items={Object.entries({
            method: '核验方法',
            images: '插图说明',
            versions: '版本历史',
            changes: '变更记录',
            sources: '资料索引',
          })}
        />
        <div className="prose">
          <section id="method">
            <h2>核验方法</h2>
            <p>
              产品规格优先采用具体变体的数据手册。矩阵能力按输入编码、缩放、指令和软件路径记录。点击参数旁的文档图标查看依据。峰值均为理论值。另见
              <a href="/benchmarks">整机推理与矩阵乘法实测</a>。显存按厂商标称 GB 展示，带宽统一为十进制
              GB/s。
            </p>
            <p>
              “待核实”表示尚无充分证据，“暂无公开资料”表示已检索的材料未披露，“不支持”仅限有明确否定证据的操作，“不适用”表示该对象不涉及此概念。路线图与已公布产品均不代表已供货。
            </p>
          </section>
          <section id="images">
            <h2>插图说明</h2>
            <p>
              首页封装、加速模组和板卡为本站使用 OpenAI
              图像生成工具创作的形态示意，同类产品可共用插图。外观、裸片排布与尺寸均不作为型号识别或规格证据。架构图按已核实的功能分层绘制。
            </p>
          </section>
          <section id="versions">
            <h2>版本历史</h2>
            <div className="row releaseActions">
              <a className="btn" href={repository + '/releases/tag/v' + revision}>
                下载 v{revision} ↗
              </a>
              <a className="btn" href="/api/v1/index.json" target="_blank" rel="noreferrer">
                JSON API ↗
              </a>
              <a className="btn" href={repository + '/issues/new?template=correction.yml'}>
                提交纠错 ↗
              </a>
              <a className="btn" href={repository + '/issues/new?template=new-hardware.yml'}>
                补充硬件 ↗
              </a>
            </div>
            {releases.map(([version, title, desc], i) => (
              <article key={version} className="versionItem">
                <div className="row between">
                  <h3>
                    <a href={repository + '/releases/tag/v' + version}>v{version}</a>　{title}
                  </h3>
                  {i + 1 < releases.length && (
                    <a href={repository + '/compare/v' + releases[i + 1][0] + '...v' + version}>查看差异 ↗</a>
                  )}
                </div>
                <p>{desc}</p>
              </article>
            ))}
          </section>
          <section id="changes">
            <h2>变更记录</h2>
            <p>
              {checked}　当前收录 {devices.length} 个变体、{arches.length} 个架构条目和 {formats.length}{' '}
              个格式。
            </p>
            {changes.map((c, i) => (
              <article className="change" key={i}>
                <small>
                  {c.date} · {c.id}
                </small>
                <h3>
                  {c.before} → {c.after}
                </h3>
                <p>
                  {c.reason}
                  <Ref ids={c.refs} />
                </p>
              </article>
            ))}
          </section>
          <section id="sources">
            <h2>资料索引</h2>
            <p>
              核验日期对应资料整理时间。自动检查记录发布前的链接访问情况，访问受限或超时的条目仍需人工复核。
              <a href={repository + '/actions/workflows/sources.yml'}>每周检查报告 ↗</a>
            </p>
            <input
              aria-label="检索资料"
              placeholder="标题、厂商、版本或适用范围"
              value={q}
              onChange={(e) => set(e.target.value)}
            />
            　{matches.length} 条{matches.length ? <References ids={matches.map((s) => s.id)} /> : <Empty />}
          </section>
        </div>
      </div>
    </>
  )
}
export default function Wiki({ section, id }: { section: string; id: string }) {
  if (section === 'formats') return id ? <FormatArticle f={F[id]} /> : <FormatIndex />
  if (section === 'architectures') return id ? <ArchArticle a={A[id]} /> : <Architectures />
  if (section === 'about') return <About />
  const t = T[id]
  return t ? (
    <>
      <Heading title={t.name} parent={['技术百科', '/wiki']} description={t.kind}>
        <Ref ids={t.refs} full />
        <Star id={id} />
      </Heading>
      <article className="prose narrow">
        <p className="lead">{t.summary}</p>
        <p>{t.body}</p>
        <a className="btn primary" href={t.href}>
          关联内容 <ArrowRight />
        </a>
        <References ids={t.refs} />
      </article>
    </>
  ) : (
    <>
      <Heading title="技术百科" description="从算子、编译器到分布式训练，了解各层的能力边界。">
        <a className="btn" href="#index">
          芯片与指令索引
        </a>
      </Heading>
      <div className="formatIndex">
        {terms.map((t) => (
          <a href={'/wiki/' + t.id} key={t.id}>
            <small>{t.kind}</small>
            <h3>{t.name}</h3>
            <p>{t.summary}</p>
          </a>
        ))}
      </div>
      <CrossIndex />
    </>
  )
}
