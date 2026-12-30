import { isOverview, scopeLabels, scopeOf } from '../src/scope'
// This is a build-only reading view. React escapes every piece of catalogue text.
// The interactive bundle still owns #root, which never contains this markup.
import { displayTime } from '../src/chronology'
import { sourceReview } from '../src/sourceHealth'
import { FormatDiagram, encodingRows } from '../src/precision/FormatDiagram'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  A,
  G,
  targets,
  D,
  F,
  T,
  S,
  arches,
  products as devices,
  overviews,
  plans,
  formats,
  terms,
  levels,
  vendors,
  unique,
  fmt,
  unit,
  peakLabel,
  variantOf,
  titleOf,
  changes,
  sources,
  tools,
  available,
  datesort,
} from '../src/catalog'
import type { Device, Fact, Support, Arch, Format } from '../src/model'
import { type StaticPage, pageName, routes } from './static-pages'
import { gemmStats, workloads } from '../src/measurements'
import mlperf from '../benchmarks/mlperf.json'
import metal from '../benchmarks/metal.json'

function Link({ to, children }: { to: string; children?: ReactNode }) {
  if (!routes.includes(to)) throw Error('无效静态内链 ' + to)
  return <a href={to}>{children || pageName(to)}</a>
}

function References({ ids }: { ids: string[] }) {
  if (!ids.length) return null
  return (
    <section id="references">
      <h2>
        资料与出处 <small>{ids.length}</small>
      </h2>
      <ol className="sr-sources">
        {ids.map((id) => {
          const s = S[id]
          const review = sourceReview(id)
          const url = new URL(s.url)
          if (url.protocol !== 'https:' || url.username || url.password) throw Error('非公开参考资料 ' + id)
          return (
            <li key={id} id={'ref-' + id}>
              <details>
                <summary>
                  {s.org} · {s.title}
                </summary>
                <p>
                  {s.kind && s.kind + ' · '}
                  {s.version} · 核验于 {s.checked}
                </p>
                {s.section && <p>{s.section}</p>}
                {s.scope && <p>{s.scope}</p>}
                {review && (
                  <p>
                    <strong>{review.label}</strong> · {review.checked}　{review.note}
                  </p>
                )}
                <a href={s.url} rel="noreferrer noopener">
                  查看原始资料 ↗
                </a>
              </details>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

type Evidence = { page: StaticPage; ids?: string[] }
function Cite({ page, ids }: Evidence) {
  if (!ids?.length) return null
  return (
    <span className="sr-cites">
      {' '}
      {unique(ids).map((id) => {
        const n = page.refs.indexOf(id) + 1
        if (n === 0) throw Error('缺少静态引文 ' + id + ' · ' + page.path)
        return (
          <a key={id} href={'#ref-' + id} aria-label={'资料 ' + n + ' ' + S[id].org}>
            [{n}]
          </a>
        )
      })}
    </span>
  )
}

function Facts({
  page,
  heading,
  items,
  children,
}: {
  page: StaticPage
  heading: string
  items?: Fact[]
  children?: ReactNode
}) {
  if (!items?.length) return null
  return (
    <section>
      <h2>{heading}</h2>
      {children}
      <dl>
        {items.map(({ label, value, refs }, i) => (
          <div key={i}>
            <dt>{label}</dt>
            <dd>
              {value}
              <Cite page={page} ids={refs} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function HardwareLinks({ cards, format }: { cards: Device[]; format?: string }) {
  if (!cards.length) return <p>目前没有符合条件的硬件记录。</p>
  return (
    <ul className="sr-index">
      {cards.map((d) => (
        <li key={d.id}>
          <Link to={'/hardware/' + d.id}>
            {d.vendor} {variantOf(d)}
          </Link>
          <small>
            {format
              ? unique(
                  d.support.filter((s) => s.format === format && available(s)).map((s) => levels[s.level]),
                ).join(' · ')
              : [A[d.arch].name, d.date, d.status].filter(Boolean).join(' · ')}
          </small>
        </li>
      ))}
    </ul>
  )
}

function SupportRow({ s, page }: { s: Support; page: StaticPage }) {
  const fields = [
    ['指令', s.instruction],
    ['输入', s.input],
    ['累加', s.acc],
    ['输出', s.output],
    ['缩放', s.scale],
    ['布局', s.layout],
    ['软件', s.software],
  ]
  return (
    <details className="sr-op">
      <summary>
        <strong>{fmt(s.format)}</strong> · {levels[s.level]}
        {s.operation && ' · ' + s.operation}
      </summary>
      <p>
        {s.detail}
        <Cite page={page} ids={s.refs} />
      </p>
      {fields.some(([, v]) => v) && (
        <dl>
          {fields
            .filter(([, v]) => v)
            .map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
      )}
      <Link to={'/formats/' + s.format}>查看 {fmt(s.format)} 编码与缩放</Link>
    </details>
  )
}

function Hardware({ d, page }: { d: Device; page: StaticPage }) {
  type Property = keyof Omit<Device, 'evidence'>
  const field = (label: string, key: Property, value?: string): Fact => ({
    label,
    value: value || String(d[key] ?? '待核实'),
    refs: d.evidence?.[key],
  })
  const withUnit = (label: string, key: Property, suffix: string) =>
    field(label, key, d[key] === undefined ? '待核实' : d[key] + ' ' + suffix)
  const related = devices.filter(
    (x) =>
      x.id !== d.id && x.vendor === d.vendor && (isOverview(d) ? x.arch === d.arch : x.family === d.family),
  )
  const revisions = changes.filter((c) => c.id === d.id)
  return (
    <>
      <p>
        <Link to={'/architectures/' + d.arch}>{A[d.arch].name}</Link> · {d.status} · {d.role}
        <Cite page={page} ids={d.refs} />
      </p>
      <Facts
        page={page}
        heading={isOverview(d) ? scopeLabels[scopeOf(d)] : '变体规格'}
        items={
          isOverview(d)
            ? [
                field('范围', 'variant', d.variant + ' · 不参与单卡统计'),
                ...(d.released ? [field('正式发布', 'released', displayTime(d.released))] : []),
                ...(d.date && d.date !== d.released ? [field('公布', 'date', displayTime(d.date))] : []),
                ...(d.documentedBy ? [field('公开记录', 'documentedBy', displayTime(d.documentedBy))] : []),
                ...(d.supply ? [field('供货', 'supply', displayTime(d.supply))] : []),
                ...(d.specs ?? []),
              ]
            : [
                field('条目类型', 'variant', scopeLabels[scopeOf(d)]),
                field('厂商', 'vendor'),
                field('产品系列', 'family'),
                field('形态与版本', 'variant'),
                ...(d.aliases?.length ? [field('别名', 'aliases', d.aliases.join('、'))] : []),
                field('芯片', 'chip'),
                field('公布时间', 'date', d.date ? displayTime(d.date) : undefined),
                field('正式发布', 'released', d.released ? displayTime(d.released) : undefined),
                ...(d.modelDocumentedBy
                  ? [field('型号记录（不含配置）', 'modelDocumentedBy', displayTime(d.modelDocumentedBy))]
                  : []),
                ...(d.documentedBy
                  ? [field('公开记录（非首发日）', 'documentedBy', displayTime(d.documentedBy))]
                  : []),
                ...(d.launch ? [field('上市日期', 'launch')] : []),
                ...(d.expected ? [field('计划时间', 'expected')] : []),
                ...(d.supply
                  ? [field('实际供货', 'supply', d.supply ? displayTime(d.supply) : undefined)]
                  : []),
                ...(d.uses.length ? [field('用途', 'uses', d.uses.join('、'))] : []),
                ...(d.vendor === 'NVIDIA' ? [field('计算能力', 'cc')] : []),
                withUnit('显存容量', 'memory', 'GB'),
                field('存储类型', 'memoryType'),
                withUnit('峰值带宽', 'bandwidth', 'GB/s'),
                withUnit('功耗', 'power', 'W'),
                field('主机总线', 'bus'),
                ...(d.link ? [field('加速器互联', 'link')] : []),
                ...(d.duplexGBs ? [withUnit('互联双向带宽', 'duplexGBs', 'GB/s')] : []),
                ...(d.specs || []),
              ]
        }
      />
      <Facts page={page} heading="计算单元" items={d.compute} />
      <Facts page={page} heading="存储层次" items={d.storage} />
      <Facts page={page} heading="互联与通信" items={d.network} />
      <section id="peaks">
        <h2>理论峰值</h2>
        {d.peaks.length ? (
          <>
            <p>浮点乘加计 2 FLOP。稀疏数值以满足对应结构要求为前提。未列出的时钟、累加和输出条件待核实。</p>
            <dl>
              {d.peaks.map((p, i) => (
                <div key={i}>
                  <dt>{peakLabel(p)}</dt>
                  <dd>
                    <strong>
                      {p.value} {unit(p)}
                    </strong>
                    <Cite page={page} ids={p.refs || d.evidence?.peaks || d.refs} />
                    {p.formula && <p>换算式　{p.formula}</p>}
                    {p.note && <p>{p.note}</p>}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p>缺少可独立核实运算条件的变体峰值。</p>
        )}
      </section>
      <section id="support">
        <h2>精度与运算条件</h2>
        {d.support.length ? (
          <>
            <p>展开记录可查阅具体指令、软件与证据。未列出的格式仍待核实。</p>
            {d.support.map((s, i) => (
              <SupportRow key={i} s={s} page={page} />
            ))}
          </>
        ) : (
          <p>尚无可核实到此型号的精度记录。缺少记录不代表硬件不支持。</p>
        )}
      </section>
      <Facts page={page} heading="软件生态" items={d.software} />
      <Facts page={page} heading="研究与应用" items={d.research} />
      <Facts page={page} heading="规格说明" items={d.notes} />
      {revisions.length > 0 && (
        <section>
          <h2>修订记录</h2>
          {revisions.map((r, i) => (
            <p key={i}>
              {r.date} · {r.before} → {r.after}。{r.reason}
              <Cite page={page} ids={r.refs} />
            </p>
          ))}
        </section>
      )}
      {related.length > 0 && (
        <section>
          <h2>同系列硬件</h2>
          <HardwareLinks cards={related} />
        </section>
      )}
    </>
  )
}

function Architecture({ a, page }: { a: Arch; page: StaticPage }) {
  const next = arches.filter((x) => x.previous === a.id)
  return (
    <>
      <p>
        {a.vendor} · {a.date || '公开时间待核实'}
        <Cite page={page} ids={a.refs} />
      </p>
      {a.aliases?.length ? <p>别名　{a.aliases.join('、')}</p> : null}
      <Facts
        page={page}
        heading="计算架构"
        items={[
          { label: '计算单元', value: a.units },
          { label: '指令与精度', value: a.isa },
          { label: '存储层次', value: a.memory },
          { label: '互联', value: a.link },
        ]}
      />
      <Facts page={page} heading="技术说明" items={a.notes} />
      <section>
        <h2>代际变化</h2>
        <p>{a.change}</p>
        {a.previous && (
          <p>
            前代　
            <Link to={'/architectures/' + a.previous} />
          </p>
        )}
        {next.map((n) => (
          <p key={n.id}>
            后续架构　
            <Link to={'/architectures/' + n.id} />
          </p>
        ))}
      </section>
      <section>
        <h2>相关产品与变体</h2>
        <HardwareLinks cards={devices.filter((d) => d.arch === a.id)} />
        {overviews
          .filter((d) => d.arch === a.id)
          .map((d) => (
            <p key={d.id}>
              {scopeLabels[scopeOf(d)]} · <Link to={'/hardware/' + d.id} />
            </p>
          ))}
      </section>
    </>
  )
}

function NumericFormat({ f, page }: { f: Format; page: StaticPage }) {
  const { widthFact, facts } = encodingRows(f)
  return (
    <>
      <p>
        {f.family}
        {f.bits ? ' · ' + f.bits + ' bit' : ''}
        <Cite page={page} ids={f.refs} />
      </p>
      <h2>起源与定义</h2>
      <p>{f.origin}</p>
      {f.aliases?.length ? <p>别名　{f.aliases.join('、')}</p> : null}
      {f.element && (
        <p>
          示例元素编码　
          <Link to={'/formats/' + f.element} />
        </p>
      )}
      {f.block && (
        <p>
          每块 {f.block} 个元素{f.scaleBits ? '，块级缩放因子及相关元数据占 ' + f.scaleBits + ' bit' : ''}
          {f.globalBits ? '，另计 ' + f.globalBits + ' bit 张量级缩放因子' : ''}。
        </p>
      )}
      <Facts page={page} heading="元素编码" items={facts}>
        <FormatDiagram format={f} source={widthFact && <Cite page={page} ids={widthFact.refs || f.refs} />} />
      </Facts>
      <Facts page={page} heading="数值性质" items={f.properties} />
      <Facts page={page} heading="缩放方式" items={f.scaling} />
      <Facts page={page} heading="适用场景" items={f.applications} />
      <section>
        <h2>硬件支持与条件</h2>
        <p>
          这里包含转换、模拟及有条件支持的记录。只有标注原生矩阵的条目确认了相应矩阵运算。详细限制请查阅各变体的运算条件。
        </p>
        <HardwareLinks
          format={f.id}
          cards={devices.filter((d) => d.support.some((s) => s.format === f.id && available(s)))}
        />
      </section>
    </>
  )
}

const reading: Record<string, [string, string, string[]]> = {
  roofline: [
    '若 P 表示计算峰值（TFLOP/s），B 表示带宽（GB/s），I 表示算术强度（FLOP/字节），则理论上界为 min(P, B × I / 1000)，转折点为 1000 × P / B。',
    '计算 I 时须使用穿过目标存储层的实际字节数。理论峰值与实测吞吐需分开处理。',
    ['/wiki/roof', '/hardware', '/benchmarks'],
  ],
  memory: [
    '先把权重、梯度、主权重、优化器状态和激活分别换算成字节。ZeRO 阶段 1 分片优化器状态，阶段 2 再分片梯度，阶段 3 进一步分片权重。',
    '分片比例取决于数据并行度。通信缓冲、临时张量及分配器行为会影响实际峰值。',
    ['/wiki/zero', '/wiki/activation', '/tools/planner'],
  ],
  storage: [
    '每行分组数为沿目标轴的元素数除以块长后向上取整。将补齐并按行对齐的数据、块级缩放因子与张量级缩放因子相加，得到总字节数。',
    '例如 NVFP4 的块长是 16。未计尾块、对齐和张量级缩放因子时，4 位元素与每块 8 位的缩放因子合计平均 4.5 位。实际布局还需检查算子要求。',
    ['/formats/nvfp4', '/formats/mxfp4', '/wiki/blas'],
  ],
  communication: [
    'N 个参与者对 S 字节做等分的环形 All-Reduce 时，每个参与者共发送 2 × (N − 1) × ⌈S / N⌉ 字节，通信分为规约分片与全量收集两个阶段。',
    '还要考虑每步启动延迟、机间带宽与链路争用。不能把双向总带宽代入单向传输时间。',
    ['/wiki/nccl', '/tools/planner'],
  ],
  planner: [
    '此模型的卡数为数据并行度 × 张量并行度 × 流水线并行度 × 上下文并行度。专家并行在数据并行组内拆分。',
    '先检查整除条件、单卡显存和微批数量，再按层间激活、梯度和专家路由分析通信。实际调度重叠取决于运行时。',
    ['/tools/memory', '/tools/communication', '/wiki/zero'],
  ],
}

const directories = [
  '/hardware',
  '/architectures',
  '/formats',
  '/matrix',
  '/compare',
  '/benchmarks',
  '/wiki',
  '/tools',
  '/about',
]

function DirectoryLinks() {
  return (
    <section>
      <h2>全站目录</h2>
      <ul className="sr-index">
        {directories.map((path) => (
          <li key={path}>
            <Link to={path} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Benchmarks() {
  const suite = 'https://github.com/mlcommons/inference_results_v5.0/tree/' + mlperf.commit
  return (
    <>
      <h2>MLPerf Inference v5.0</h2>
      <p>
        已收录 {mlperf.rows.length} 条 Closed、Datacenter、Available 组的单节点整机记录，覆盖{' '}
        {unique(mlperf.rows.map((x) => x.model)).length}{' '}
        个工作负载。不同模型、场景和单位不能直接排名。整机得分不能按卡数等分为单卡实测。
      </p>
      <dl>
        {unique(mlperf.rows.map((row) => row.model)).map((model) => {
          const rows = mlperf.rows.filter((row) => row.model === model)
          return (
            <div key={model}>
              <dt>{workloads[model] || model}</dt>
              <dd>
                {rows.length} 条 · {unique(rows.map((r) => r.scenario + '（' + r.unit + '）')).join('、')}
              </dd>
            </div>
          )
        })}
      </dl>
      <p>
        <a href={suite} rel="noreferrer noopener">
          核对 MLCommons 原始结果 ↗
        </a>
      </p>
      <h2>
        {metal.gpu} · {metal.precision} 方阵乘法
      </h2>
      <p>
        {metal.date} · {metal.os} · {metal.method}。每个尺寸先预热 {metal.warmup} 批。下表按每次矩阵乘法的 GPU
        耗时中位数计算吞吐，浮点运算量按 2N³ 计。
      </p>
      <dl>
        {metal.rows.map((row) => {
          const stats = gemmStats(row)
          return (
            <div key={row.n}>
              <dt>N = {row.n}</dt>
              <dd>
                {stats.median.toFixed(4)} ms · {stats.rate.toFixed(3)} TFLOP/s · {row.samplesMs.length} 个样本
              </dd>
            </div>
          )
        })}
      </dl>
      <p>
        完整筛选、样本与下载需要启用 JavaScript。也可查阅 <Link to="/tools/roofline" /> 的理论上界。
      </p>
    </>
  )
}

function Directory({ page }: { page: StaticPage }) {
  const { section, id, path } = page
  if (section === 'tools' && id) {
    const [formula, scope, links] = reading[id] || [
      page.entry!.desc,
      '交互计算需要启用 JavaScript。',
      ['/tools'],
    ]
    return (
      <>
        <h2>估算方法</h2>
        <p>{formula}</p>
        <p>{scope}</p>
        <h2>相关资料</h2>
        <ul>
          {links.map((p) => (
            <li key={p}>
              <Link to={p} />
            </li>
          ))}
        </ul>
      </>
    )
  }
  switch (path) {
    case '/':
      return (
        <>
          <DirectoryLinks />
          <section>
            <h2>最近公开的硬件</h2>
            <HardwareLinks
              cards={devices
                .filter((d) => d.date && ['已发布', '已上市'].includes(d.status))
                .sort(datesort)
                .slice(0, 8)}
            />
          </section>
          <section>
            <h2>从精度到硬件</h2>
            <p>
              从 <Link to="/formats/bf16" /> 的指数范围开始，比较 <Link to="/formats/mxfp4" /> 与{' '}
              <Link to="/formats/nvfp4" /> 的块级缩放因子，再查询 <Link to="/matrix" />。
            </p>
          </section>
        </>
      )
    case '/hardware':
      return (
        <>
          <p>按厂商查询产品与芯片。系列、代际概览和规划单独列出。</p>
          <nav aria-label="厂商">
            {vendors.map((v, i) => (
              <a key={v} href={'#vendor-' + i}>
                {v}
              </a>
            ))}
          </nav>
          {vendors.map((v, i) => (
            <section key={v} id={'vendor-' + i}>
              <h2>{v}</h2>
              <HardwareLinks cards={devices.filter((d) => d.vendor === v)} />
              {overviews.some((d) => d.vendor === v) && (
                <>
                  <h3>系列与代际概览</h3>
                  <HardwareLinks cards={overviews.filter((d) => d.vendor === v)} />
                </>
              )}
              {plans.some((d) => d.vendor === v) && (
                <>
                  <h3>预告与规划</h3>
                  <HardwareLinks cards={plans.filter((d) => d.vendor === v)} />
                </>
              )}
            </section>
          ))}
        </>
      )
    case '/targets':
      return (
        <>
          <h2>海光 DCU</h2>
          <ul>
            {targets.map((t) => (
              <li key={t.id}>
                <Link to={'/targets/' + t.id} />　{t.names.join(' · ')}
                <p>{t.summary}</p>
              </li>
            ))}
          </ul>
        </>
      )
    case '/architectures':
      return (
        <>
          {vendors.map((v) => (
            <section key={v}>
              <h2>{v}</h2>
              <ul className="sr-index">
                {arches
                  .filter((a) => a.vendor === v)
                  .map((a) => (
                    <li key={a.id}>
                      <Link to={'/architectures/' + a.id} />
                      <small>
                        {a.date || '时间待核实'} · {a.units}
                      </small>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </>
      )
    case '/formats':
      return (
        <>
          {unique(formats.map((f) => f.family)).map((family) => (
            <section key={family}>
              <h2>{family}</h2>
              <ul className="sr-index">
                {formats
                  .filter((f) => f.family === family)
                  .map((f) => (
                    <li key={f.id}>
                      <Link to={'/formats/' + f.id} />
                      <small>{f.summary}</small>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </>
      )
    case '/matrix':
      return (
        <>
          <h2>各格式的硬件记录</h2>
          <p>同一变体可具有多条计算路径。两列会有交集，不能相加。点击格式查看具体硬件及其他支持层级。</p>
          <dl>
            {formats.map((f) => {
              const count = (level: string) =>
                devices.filter((d) => d.support.some((s) => s.format === f.id && s.level === level)).length
              return (
                <div key={f.id}>
                  <dt>
                    <Link to={'/formats/' + f.id} />
                  </dt>
                  <dd>
                    原生矩阵 {count('matrix')} 条 · 非矩阵 {count('native')} 条
                  </dd>
                </div>
              )
            })}
          </dl>
        </>
      )
    case '/compare':
      return (
        <>
          <h2>按工作负载核对条件</h2>
          <ol>
            <li>先确认相同的硬件边界，例如单卡或单模组。</li>
            <li>匹配算子、输入格式、累加精度和稀疏条件，再比较峰值。</li>
            <li>
              在 <Link to="/benchmarks" /> 中核对模型、系统配置与单位。实际吞吐还取决于软件版本和并行方式。
            </li>
          </ol>
          <h2>示例产品</h2>
          <HardwareLinks
            cards={[D.b200, D['rtx-pro-5000'], D['ascend-950pr'], D['ascend-950dt'], D.mi300x, D.mi355x]}
          />
        </>
      )
    case '/benchmarks':
      return <Benchmarks />
    case '/wiki':
      return (
        <>
          <h2>技术词条</h2>
          <ul className="sr-index">
            {terms.map((t) => (
              <li key={t.id}>
                <Link to={'/wiki/' + t.id} />
                <small>
                  {t.kind} · {t.summary}
                </small>
              </li>
            ))}
          </ul>
        </>
      )
    case '/tools':
      return (
        <>
          <h2>计算方法</h2>
          <ul className="sr-index">
            {tools.map(([key, name, summary]) => (
              <li key={key}>
                <Link to={'/tools/' + key}>{name}</Link>
                <small>{summary}</small>
              </li>
            ))}
          </ul>
        </>
      )
    case '/about':
      return (
        <>
          <h2>核验方法</h2>
          <p>
            按芯片、板卡、模组和整机分开记录。合并来源时保留版本、适用对象、计算公式和冲突。缺少型号依据的资料保持待核实。
          </p>
          <h2>修订记录</h2>
          <ul>
            {[...changes].sort(datesort).map((c, i) => (
              <li key={i}>
                <Link to={'/hardware/' + c.id}>
                  {titleOf(D[c.id])} · {D[c.id].variant}
                </Link>{' '}
                · {c.date}
                <p>
                  {c.before} → {c.after}。{c.reason}
                </p>
              </li>
            ))}
          </ul>
          <References ids={sources.map((s) => s.id)} />
        </>
      )
    default:
      return <DirectoryLinks />
  }
}

function Body({ page }: { page: StaticPage }) {
  if (page.id) {
    switch (page.section) {
      case 'hardware':
        return <Hardware d={D[page.id]} page={page} />
      case 'targets': {
        const t = G[page.id]
        return (
          <>
            <h2>设备与配置</h2>
            <p>{t.names.join(' · ') || '仅记录编译目标'}</p>
            {t.mappings.length ? (
              <ul>
                {t.mappings.map((m) => (
                  <li key={m.device}>
                    <Link to={'/hardware/' + m.device} /> <Cite page={page} ids={m.refs} />
                  </li>
                ))}
              </ul>
            ) : (
              <p>尚无已核实的商品配置映射，以下证据只限此编译目标。</p>
            )}
            <Facts page={page} heading="指令与证据" items={t.facts} />
          </>
        )
      }
      case 'architectures':
        return <Architecture a={A[page.id]} page={page} />
      case 'formats':
        return <NumericFormat f={F[page.id]} page={page} />
      case 'wiki': {
        const t = T[page.id]
        return (
          <>
            <h2>{t.kind}</h2>
            <p>
              {t.body}
              <Cite page={page} ids={t.refs} />
            </p>
            <p>
              延伸阅读　
              <Link to={t.href.split('?')[0]} />
            </p>
          </>
        )
      }
    }
  }
  return <Directory page={page} />
}

export function renderReader(page: StaticPage) {
  return renderToStaticMarkup(
    <main className="sr-page" id="reader">
      <nav aria-label="站点导航">
        <Link to="/">MikuSilicon</Link>
        <Link to="/hardware" />
        <Link to="/architectures" />
        <Link to="/targets" />
        <Link to="/formats" />
        <Link to="/tools" />
        <Link to="/wiki" />
      </nav>
      <article>
        {page.path !== '/' && (
          <nav aria-label="当前位置" className="sr-trail">
            {page.trail.slice(0, -1).map((t) => (
              <Link key={t.path} to={t.path}>
                {t.label}
              </Link>
            ))}
            <span aria-current="page">{page.heading}</span>
          </nav>
        )}
        <h1>{page.heading}</h1>
        <p className="sr-lead">{page.summary}</p>
        <p className="sr-note">资料日期 {page.updated} · 当前为静态阅读版，交互筛选与计算需要 JavaScript。</p>
        <Body page={page} />
        <References ids={page.refs} />
      </article>
      <nav aria-label="更多链接">
        <a href="#reader">返回顶部 ↑</a>
        <Link to="/matrix" />
        <Link to="/benchmarks" />
        <Link to="/compare" />
        <Link to="/about" />
      </nav>
    </main>,
  )
}
