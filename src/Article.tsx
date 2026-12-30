import { scopeOf, scopeLabels, isOverview } from './scope'
import { hygonIndex, OverviewArticle } from './Overview'
import { displayTime } from './chronology'
import { SupportList, PairDetails } from './Capability'
import { operandPairs } from './operandPairs'
import { targetOf } from './matrixView'
import { DeviceProfile } from './SiliconMap'
import { ChevronRight } from 'lucide-react'
import {
  A,
  F,
  products as devices,
  cardGeneration,
  generationOf,
  fmt,
  terms,
  peakLabel,
  unit,
  variants,
  variantOf,
  checked,
  changes,
  sourceIds,
} from './catalog'
import {
  Add,
  Art,
  CopyLink,
  Crumb,
  Facts,
  PickDevice,
  Ref,
  Related,
  Star,
  Toc,
  display,
  navigate,
} from './ui'
import { ToolLinks } from './Home'
import { Scroller } from './Directory'
import type { Device, Fact, Peak } from './model'
export const sourceOf = (d: Device, k: keyof Device) =>
  k === 'evidence' ? d.refs : d.evidence?.[k] || d.refs
export const peakRefs = (d: Device, p: Peak) => p.refs || sourceOf(d, 'peaks')
export function specsOf(d: Device) {
  const item = (label: string, k: keyof Device, v?: string): Fact => ({
    label,
    value: v || String(d[k] || '待核实'),
    refs: d[k] === undefined ? [] : sourceOf(d, k),
  })
  return {
    基础规格: [
      item('别名', 'aliases', d.aliases?.join('、')),
      item('条目类型', 'variant', scopeLabels[scopeOf(d)]),
      item('产品系列', 'family'),
      ...(d.vendor === '海光' ? [item('产品代际', 'arch', cardGeneration(d))] : []),
      item('芯片', 'chip'),
      item('架构', 'arch', A[d.arch].name),
      item('产品定位', 'role', d.role + ' · ' + d.uses.join('、')),
      item('形态 / 版本', 'variant'),
      item('产品状态', 'status'),
      item('公布时间', 'date', d.date ? displayTime(d.date) : undefined),
      item('正式发布', 'released', d.released ? displayTime(d.released) : undefined),
      ...(d.modelDocumentedBy
        ? [item('型号记录（不含配置）', 'modelDocumentedBy', displayTime(d.modelDocumentedBy))]
        : []),
      ...(d.documentedBy ? [item('公开记录（非首发日）', 'documentedBy', displayTime(d.documentedBy))] : []),
      item('上市', 'launch', d.launch ? displayTime(d.launch) : undefined),
      item('实际供货', 'supply', d.supply ? displayTime(d.supply) : undefined),
      ...(d.expected ? [item('预计时间', 'expected')] : []),
      item('功耗', 'power', display(d.power, 'W')),
      ...(d.specs || []),
    ],
    计算架构: [
      item('计算能力', 'cc', d.vendor === 'NVIDIA' ? d.cc : '不适用（CUDA CC）'),
      ...(d.compute || []),
    ],
    存储系统: [
      item('显存', 'memory', display(d.memory, 'GB')),
      item('存储类型', 'memoryType'),
      item('峰值带宽', 'bandwidth', display(d.bandwidth, 'GB/s')),
      ...(d.storage || []),
    ],
    互联与通信: [
      item('主机总线', 'bus'),
      item('加速器互联', 'link'),
      item('双向带宽', 'duplexGBs', display(d.duplexGBs, 'GB/s')),
      ...(d.network || []),
    ],
    软件生态: d.software,
  }
}
export function Peaks({ d }: { d: Device }) {
  return !d.peaks.length ? (
    <p className="muted">缺少能归属于该变体、且运算条件明确的公开峰值。</p>
  ) : (
    <>
      <p className="muted">
        当前变体理论峰值。浮点乘加按 2 FLOP 计，整数按 TOPS
        单列。稀疏项是满足对应结构化稀疏要求时的等效值。未注明的累加、写回与时钟条件待核实。
      </p>
      <Scroller id="peak">
        <table className="dataTable">
          <thead>
            <tr>
              {['输入格式', '计算通路', '峰值', '累加 / 输出', '口径与推导'].map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.peaks.map((p, i) => (
              <tr key={i}>
                <td>{F[p.format] ? <a href={'/formats/' + p.format}>{fmt(p.format)}</a> : fmt(p.format)}</td>
                <td>
                  {p.matrix ? '矩阵' : '通用'} · {p.sparse ? '稀疏' : '稠密'}
                </td>
                <td>
                  <strong>{display(p.value)}</strong> {unit(p)}
                </td>
                <td>
                  {p.acc || '待核实'} / {p.output || '待核实'}
                </td>
                <td>
                  {[p.note, p.formula].filter(Boolean).join('　') || '厂商规格表'}
                  <Ref
                    ids={peakRefs(d, p)}
                    context={variantOf(d) + ' · ' + peakLabel(p) + ' · ' + p.value + ' ' + unit(p)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scroller>
    </>
  )
}
export default function Article({ d }: { d: Device }) {
  if (isOverview(d)) return <OverviewArticle d={d} />
  const a = A[d.arch],
    same = variants(d),
    specs = specsOf(d)
  const family = devices.filter((x) => x.family === d.family && x.vendor === d.vendor && x.id !== d.id)
  const other = devices.filter((x) => x.arch === d.arch && x.family !== d.family)
  const neighbors = devices.filter(
    (x) => x.vendor === d.vendor && (x.arch === a.previous || A[x.arch].previous === d.arch),
  )
  const rivals = devices
    .filter(
      (x) =>
        x.vendor !== d.vendor &&
        x.uses.some((u) => d.uses.includes(u)) &&
        x.memory &&
        d.memory &&
        Math.abs(x.memory - d.memory) / d.memory < 0.35,
    )
    .slice(0, 4)
  const links = terms.filter((t) =>
    d.software.some((f) => (f.label + f.value).toLowerCase().includes(t.name.split(' ')[0].toLowerCase())),
  )
  const records = changes.filter((c) => c.id === d.id)
  const toc = Object.entries({
    overview: '基础规格',
    compute: '计算架构',
    peak: '理论算力',
    precision: '混合精度',
    memory: '存储系统',
    network: '互联与通信',
    software: '软件生态',
    related: '相关内容',
    ...(scopeOf(d) === 'plan' ? {} : { tools: '科研工具' }),
  })
  const subject = variantOf(d)
  return (
    <>
      <Crumb
        items={[
          ['硬件数据库', '/hardware'],
          [d.vendor, '/hardware?vendor=' + d.vendor],
          [d.family, '/hardware?family=' + encodeURIComponent(d.family)],
          [d.name],
        ]}
      />
      <div className="product">
        <div className="productArt">
          <Art d={d} />
          <a href="/about#images">形态示意 · 非实拍</a>
        </div>
        <div>
          <div className="row">
            <b className="wordmark">{d.vendor}</b>
            <span className="status">{d.status}</span>
            <a className="accent" href={'/architectures/' + d.arch}>
              {a.name} <ChevronRight size={15} />
            </a>
          </div>
          <h1>{d.name}</h1>
          {targetOf(d) && (
            <a className="accent" href={'/targets/' + targetOf(d)!.target}>
              编译目标 · {targetOf(d)!.target} →
            </a>
          )}
          {d.vendor === '海光' && (
            <p className="row">
              <a href={hygonIndex}>海光深算</a> /
              {generationOf(d) ? (
                <a href={'/hardware/' + generationOf(d)!.id}>{cardGeneration(d)}</a>
              ) : (
                <span>{cardGeneration(d)}</span>
              )}{' '}
              <Ref ids={d.evidence?.arch ?? d.refs} context={d.name + ' · 代际依据'} />
            </p>
          )}
          {scopeOf(d) === 'chip' && <p>芯片规格。单卡配置请另查对应板卡或模组。</p>}
          {scopeOf(d) === 'plan' && <p>预告与规划 · 以下信息以披露时的版本为准。</p>}
          <div className="row">
            {same.length > 1 ? (
              <PickDevice
                compact
                options={same}
                label="切换变体"
                value={d.id}
                change={(id) => navigate('/hardware/' + id, false, true)}
              />
            ) : (
              <strong>{d.variant}</strong>
            )}
            <span className="muted row dates">
              <span>{d.role}</span>
              {d.date && d.date !== d.released && <span>公布于 {displayTime(d.date)}</span>}
              {d.released ? (
                <span>正式发布 {displayTime(d.released)}</span>
              ) : d.vendor === '海光' ? (
                <span>未查到独立发布日</span>
              ) : null}
              {d.documentedBy && <span>公开记录 {displayTime(d.documentedBy)}</span>}
              {d.modelDocumentedBy && <span>型号记录 {displayTime(d.modelDocumentedBy)}</span>}
              {d.launch && <span>上市于 {displayTime(d.launch)}</span>}
              {d.supply && <span>供货于 {displayTime(d.supply)}</span>}
            </span>
          </div>
          <p>
            {d.summary}
            <Ref ids={d.refs} context={subject} />
          </p>
          <div className="row">
            <Add d={d} full />
            <Star id={d.id} full />
            <CopyLink />
            <Ref ids={sourceIds([d, records])} full context={subject} />
          </div>
        </div>
      </div>
      <div className="metrics">
        {(
          [
            ['显存容量', display(d.memory, 'GB'), d.evidence?.memory],
            ['显存带宽', display(d.bandwidth, 'GB/s'), d.evidence?.bandwidth],
            ['功耗', display(d.power, 'W'), d.evidence?.power],
            d.vendor === 'NVIDIA'
              ? (['CUDA 计算能力', d.cc, d.evidence?.cc] as const)
              : (['互联技术', d.link, d.evidence?.link] as const),
          ] as const
        ).map(([k, v, ids]) => (
          <div key={k}>
            <small>
              {k}
              <Ref ids={ids} context={subject + ' · ' + k} />
            </small>
            <strong>{v || '待核实'}</strong>
          </div>
        ))}
      </div>
      <DeviceProfile d={d} key={d.id} />
      <div className="reader">
        <Toc items={toc} />
        <div className="prose">
          <section id="overview">
            <h2>基础规格</h2>
            <p>
              所属系列　<a href={'/hardware?family=' + encodeURIComponent(d.family)}>{d.family} →</a>
            </p>
            {!!family.length && (
              <div className="row siblings">
                {family.slice(0, 7).map((x) => (
                  <a key={x.id} className="chip" href={'/hardware/' + x.id}>
                    {x.name === d.name ? x.variant : variants(x).length > 1 ? variantOf(x) : x.name}
                  </a>
                ))}
              </div>
            )}
            <Facts name={subject} refs={d.refs} facts={specs['基础规格']} />
            {d.notes?.length ? (
              <>
                <h3>口径与资料差异</h3>
                <Facts name={subject} refs={d.refs} facts={d.notes} />
              </>
            ) : null}
          </section>
          <section id="compute">
            <h2>计算架构</h2>
            <p>
              <a href={'/architectures/' + a.id}>{a.name}</a>　{a.summary}
              <Ref ids={a.refs} />
            </p>
            <Facts name={subject} refs={d.refs} facts={specs['计算架构']} />
            {d.cc && (
              <p>
                计算能力标识特性集，不能用版本号推算吞吐倍率。<a href="/wiki/ptx">如何解读指令约束 →</a>
              </p>
            )}
          </section>
          <section id="peak">
            <h2>理论算力</h2>
            <Peaks d={d} />
          </section>
          <section id="precision">
            <h2>混合精度</h2>
            <p>
              按编码与操作分列。没有记录的格式仍待核实。<a href={'/matrix?arch=' + a.id}>查看同架构矩阵 →</a>
            </p>
            <PairDetails d={d} entries={operandPairs(d)} />
            <SupportList d={d} />
          </section>
          <section id="memory">
            <h2>存储系统</h2>
            <Facts name={subject} refs={d.refs} facts={specs['存储系统']} />
            {!!d.bandwidth && (
              <p>
                <a href={'/tools/roofline?device=' + d.id}>代入 Roofline 分析计算与访存瓶颈 →</a>
              </p>
            )}
          </section>
          <section id="network">
            <h2>互联与通信</h2>
            <Facts name={subject} refs={d.refs} facts={specs['互联与通信']} />
          </section>
          <section id="software">
            <h2>软件生态</h2>
            <Facts name={subject} refs={d.refs} facts={d.software} />
            <div className="row">
              {links.map((t) => (
                <a key={t.id} href={'/wiki/' + t.id}>
                  {t.name} →
                </a>
              ))}
            </div>
          </section>
          <section id="related">
            <h2>相关内容</h2>
            {d.research?.length ? <Facts facts={d.research} refs={d.refs} /> : null}
            {[
              ['同系列的其他变体', family],
              ['同一架构下的其他系列', other],
              ['相邻代际参考', neighbors],
              ['用途重合、显存相近的其他厂商产品', rivals],
            ].map(
              ([title, rows]) =>
                !!rows.length && (
                  <div key={String(title)}>
                    <h3>{String(title)}</h3>
                    <Related items={(rows as Device[]).slice(0, 6)} />
                  </div>
                ),
            )}
          </section>
          <small>
            更新于 {d.updated || checked} · {records.length} 条调整记录　
            <a href="/about#changes">核验与更正 →</a>
          </small>
        </div>
      </div>
      {scopeOf(d) !== 'plan' && (
        <section id="tools">
          <div className="section">
            <h2>{d.name} · 估算工具与实测资料</h2>
          </div>
          <ToolLinks device={d.id} />
        </section>
      )}
    </>
  )
}
