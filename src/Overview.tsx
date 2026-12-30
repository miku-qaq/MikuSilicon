import { A, changes, generationOf, overviews, products, sourceIds, unique } from './catalog'
import { compareTime, displayTime, eventKeys, events, isTimeMode, releaseTime, timeModes } from './chronology'
import { SupportList } from './Capability'
import { targetOf } from './matrixView'
import { Facts, Heading, Ref, Star, get, params, path } from './ui'
import type { Device, Fact } from './model'
import { scopeLabels, scopeOf } from './scope'
import './overview.css'

export const hygonCards = products.filter((d) => d.vendor === '海光')
const generations = overviews.filter((d) => d.generationOverview)
export const hygonIndex = '/hardware?vendor=海光&dcu=generations'

export function OverviewLinks({ arch }: { arch: string }) {
  const group = overviews.find((d) => d.arch === arch)
  return group ? (
    <a href={'/hardware/' + group.id}>
      {group.name} · {scopeLabels[scopeOf(group)]} →
    </a>
  ) : null
}

const modelNote =
  '记录年表示当年已有公开资料提及该型号，不能据此推断具体配置的首发日。部分代际归属来自第三方资料，间接判断标为“推定”。点击行末图标可查阅依据。'

function Models({ items, group }: { items: Device[]; group: string }) {
  if (!items.length) return null
  // A model may be documented years before a particular memory configuration.
  const rows = items.map((d) => ({
    d,
    record:
      releaseTime(d, 'modelDocumentedBy') ?? releaseTime(d, 'announced') ?? releaseTime(d, 'documentedBy'),
    target: d.compute?.find((f) => f.label === '编译目标'),
    lineage: d.specs?.find((f) => f.label === '代际依据'),
  }))
  rows.sort(
    (a, b) =>
      compareTime(a.record?.value, b.record?.value) ||
      a.d.name.localeCompare(b.d.name, 'en', { numeric: true }),
  )
  return (
    <table className="modelLinks" aria-label={group + ' · 型号与公开记录'}>
      <thead>
        <tr>
          <th scope="col">型号</th>
          <th scope="col">记录年</th>
          <th scope="col">显存</th>
          <th scope="col">编译目标</th>
          <th scope="col">来源</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ d, record, target, lineage }) => {
          const gfx = targetOf(d)?.target
          const inferred = d.generationBasis === 'inferred'
          const ids = unique([
            ...(d.evidence?.arch ?? []),
            ...(record ? (d.evidence?.[record.key] ?? []) : []),
            ...(d.evidence?.memory ?? []),
            ...(target?.refs ?? []),
          ])
          return (
            <tr key={d.id}>
              <th scope="row">
                <a
                  href={'/hardware/' + d.id}
                  aria-label={d.name + ' · ' + d.variant + (inferred ? ' · 代际推定' : '')}
                >
                  {d.name.replace(/^DCU /, '')}
                  {inferred && <span className="modelInference">推定</span>}
                </a>
              </th>
              <td title={record?.label}>{record?.value.slice(0, 4) ?? '待核实'}</td>
              <td>{d.memory ? d.memory + ' GB' : '待核实'}</td>
              <td>
                {gfx ? (
                  <a className="modelGfx" href={'/targets/' + gfx}>
                    {gfx}
                  </a>
                ) : (
                  <span className="muted">待核实</span>
                )}
              </td>
              <td>
                <Ref
                  ids={ids}
                  context={[d.name, d.variant, record?.label, lineage?.value, target?.value]
                    .filter(Boolean)
                    .join(' · ')}
                />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

// Existing dcu=generations links have a dedicated, non-comparable reading view.
// Retain the product filters in the return URL. They cannot be applied to an entire generation.
export function HygonOverview() {
  const back = params()
  back.set('dcu', 'cards')
  if (!back.has('vendor') && !back.has('family') && !back.has('q') && !back.has('arch'))
    back.set('vendor', '海光')
  const mode = get('sort')
  const desc = get('dir') === 'desc'
  const event = (d: Device) => releaseTime(d, isTimeMode(mode) ? mode : 'released')
  const ordered = generations.slice()
  if (isTimeMode(mode)) ordered.sort((a, b) => compareTime(event(a)?.value, event(b)?.value, desc))
  const pending = hygonCards.filter((d) => !generationOf(d))
  return (
    <>
      <Heading title="海光深算 · 代际概览" parent={['架构图谱', '/architectures']} description={modelNote}>
        <a className="btn" href="/targets">
          编译目标 →
        </a>
        <a className="btn" href={path() + '?' + back}>
          ← 返回具体型号
        </a>
      </Heading>
      <div className="lineage">
        <div className="row between">
          <h2>
            深算 DCU <Ref ids={['v-dcu-line']} context="海光 DCU 代际与具体型号" />
          </h2>
          <small>
            {generations.length} 代 · {unique(hygonCards.map((d) => d.name)).length} 个型号 ·{' '}
            {hygonCards.length} 种配置
          </small>
        </div>
        {isTimeMode(mode) && (
          <p className="muted">
            按{timeModes[mode]}
            {desc ? '降' : '升'}序展示各代，缺少该项的记录排在末尾。板卡筛选条件在返回后保留。
          </p>
        )}
        {ordered.map((d) => {
          const members = hygonCards.filter((x) => generationOf(x)?.id === d.id)
          const t = event(d)
          const documented = d.documentedBy && t?.key !== 'documentedBy'
          return (
            <section className="lineageRow" key={d.id}>
              <div>
                <a className="lineageTitle" href={'/hardware/' + d.id}>
                  {d.name} →
                </a>
                <small>
                  {t ? t.label : (isTimeMode(mode) ? timeModes[mode] : '正式发布') + '待核实'}
                  {t && <Ref ids={d.evidence?.[t.key] ?? d.refs} context={d.name + ' · ' + t.label} />}
                </small>
                {documented && (
                  <small>
                    公开记录 {d.documentedBy}
                    <Ref ids={d.evidence?.documentedBy ?? d.refs} />
                  </small>
                )}
              </div>
              <div>
                <p>{d.summary}</p>
                {members.length ? (
                  <Models items={members} group={d.name} />
                ) : (
                  <small>暂无可独立核实的在库型号</small>
                )}
              </div>
              <a href={'/architectures/' + d.arch}>查看架构 →</a>
            </section>
          )
        })}
        {!!pending.length && (
          <section className="unassigned">
            <h3>尚未确认代际的型号</h3>
            <p>这些型号已有独立资料。相似名称、编译目标或支持的格式不足以确定代际。</p>
            <Models items={pending} group="尚未确认代际" />
          </section>
        )}
      </div>
    </>
  )
}

export function OverviewArticle({ d }: { d: Device }) {
  const records = changes.filter((c) => c.id === d.id)
  const members = products.filter((x) => x.arch === d.arch)
  const kind = scopeLabels[scopeOf(d)]
  const timeline: Fact[] = eventKeys.flatMap((k) =>
    d[k] ? [{ label: events[k], value: displayTime(d[k]!), refs: d.evidence?.[k] }] : [],
  )
  const sections: [string, Fact[] | undefined][] = [
    ['时间与披露范围', [...timeline, ...(d.specs ?? []), ...(d.notes ?? [])]],
    ['计算架构', d.compute],
    ['存储与互联', [...(d.storage ?? []), ...(d.network ?? [])]],
    ['软件生态与应用', [...d.software, ...(d.research ?? [])]],
  ]
  return (
    <>
      <Heading
        title={d.name}
        parent={d.generationOverview ? ['海光深算 · 代际概览', hygonIndex] : ['架构图谱', '/architectures']}
        description={d.vendor + '　/　' + kind + '　/　' + d.variant}
      >
        <Star id={d.id} />
        <Ref ids={sourceIds([d, records])} full context={d.name + ' · ' + kind} />
      </Heading>
      <div className="lineage prose overviewArticle">
        <p className="lead">
          {d.summary}
          <Ref ids={d.refs} />
        </p>
        <section className="unassigned">
          <h3>{members.length ? '关联型号' : '适用范围'}</h3>
          <p>
            本页汇总代际或系列资料，不参与单卡对比、算力估算和精度覆盖率统计。
            {!members.length && '目前暂无已核实归属的具体配置。'}
          </p>
          {members.length > 0 && <p className="muted">{modelNote}</p>}
          <Models items={members} group={d.name} />
          <div className="row">
            <a href={'/architectures/' + d.arch}>{A[d.arch].name} · 查看架构 →</a>
            <a
              href={
                '/matrix?vendor=' + encodeURIComponent(d.vendor) + (members.length ? '&arch=' + d.arch : '')
              }
            >
              查看{members.length ? '关联型号' : d.vendor}精度矩阵 →
            </a>
          </div>
        </section>
        {sections.map(([name, facts]) =>
          facts?.length ? (
            <section key={name}>
              <h2>{name}</h2>
              <Facts facts={facts} refs={d.refs} />
            </section>
          ) : null,
        )}
        {!!d.support.length && (
          <section id="precision">
            <h2>精度披露与限制</h2>
            <p className="muted">结论只覆盖资料中明确列出的产品及操作。</p>
            <SupportList d={d} />
          </section>
        )}
      </div>
    </>
  )
}
