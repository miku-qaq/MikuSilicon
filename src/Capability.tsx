import { F, fmt, levels, supports, variantOf } from './catalog'
import type { Device, Support } from './model'
import { Ref, References, useApp } from './ui'

export function supportText(s: Support) {
  return [s.operation, s.detail, s.instruction, s.input, s.acc, s.output, s.scale, s.layout, s.software]
    .filter(Boolean)
    .join(' · ')
}
function scopeLabel(entry?: Support) {
  if (!entry) return levels.unknown
  if (entry.level === 'unknown') return '线索待核'
  if (entry.level === 'conditional' && entry.operation === '带缩放矩阵乘的元素输入') return '需缩放'
  if (entry.level !== 'no') return levels[entry.level]
  if (entry.instruction === 'Mmad' && entry.operation === '矩阵乘加输入') return 'Mmad ×'
  if (entry.instruction === 'rotate_activation_fp4quant') return '旋转量化 ×'
  if (entry.operation === 'vLLM-GCU FP8 模型量化') return '插件 ×'
  if (entry.operation === '无缩放矩阵乘') return '无缩放 ×'
  if (entry.operation?.includes('矩阵')) return '矩阵 ×'
  return entry.operation?.includes('原生') ? '原生 ×' : '不支持 ×'
}
function evidenceNeeded(id: string) {
  const format = F[id]
  if (format?.family === '缩放因子')
    return '需要核实算子怎样读取或转换该缩放因子。仅标注 FP8 不足以确定缩放因子的编码。'
  if (format?.block)
    return (
      '还需确认元素编码、每块 ' +
      format.block +
      ' 个元素的分组方式和缩放因子。仅支持其中的元素格式无法确认整套方案。'
    )
  if (format?.family === 'FP8')
    return '需要明确的输入类型与算子。仅标注 FP8 无法区分指数偏置、特殊值及零的编码。'
  if (format?.family === '整数')
    return '需要确认有符号整数的位宽与运算路径。量化权重的存储位宽无法说明实际计算精度。'
  return '还需核实该变体的指令或软件路径。不能从相近格式或同架构产品推定支持。'
}
function Capability({ d, id, members }: { d: Device; id: string; members?: Device[] }) {
  const rows = supports(d, id)
  const stages = d.software.filter((f) => f.recipe?.format === id)
  const shared =
    members?.every(
      (m) => JSON.stringify(m.software.filter((f) => f.recipe?.format === id)) === JSON.stringify(stages),
    ) ?? true
  return (
    <div className="capInfo">
      {members ? (
        <>
          <p>
            {d.name} · <a href={'/formats/' + id}>{fmt(id)}</a>　以下 {members.length} 个变体的精度记录一致。
          </p>
          <div className="matrixMemberLinks">
            {members.map((m) => (
              <a key={m.id} href={'/hardware/' + m.id}>
                {m.variant}
              </a>
            ))}
          </div>
        </>
      ) : (
        <p>
          <a href={'/hardware/' + d.id}>{variantOf(d)}</a>　/　<a href={'/formats/' + id}>{fmt(id)}</a>
        </p>
      )}
      {(!rows.length || rows.every((s) => s.level === 'unknown')) && (
        <section>
          <h3>{rows.length ? '已有线索，证据不足' : '暂无对应记录'}</h3>
          <p>{evidenceNeeded(id)}</p>
          <p>待核实项不计入支持结果，也不能据此判定不支持。</p>
        </section>
      )}
      {shared && stages.length > 0 && (
        <section>
          <h3>训练配方 · {stages[0].recipe?.library}</h3>
          {stages.map((f) => (
            <p key={f.label}>
              <b>{f.recipe?.stage}　</b>
              {f.value}
            </p>
          ))}
          <details>
            <summary>查看配方依据</summary>
            <References ids={[...new Set(stages.flatMap((f) => f.refs ?? []))]} />
          </details>
        </section>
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
              <a href={'/matrix?instruction=' + encodeURIComponent(s.instruction)}>
                查看同指令或接口的记录 →
              </a>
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
  members,
}: {
  d: Device
  id: string
  named?: boolean
  only?: Support
  members?: Device[]
}) {
  const { open } = useApp()
  const rows = only ? [only] : supports(d, id),
    s = rows[0],
    level = s?.level || 'unknown'
  const desc = s ? rows.map(supportText).join(' / ') : '暂无对应记录。' + evidenceNeeded(id)
  const label = scopeLabel(s)
  return (
    <button
      className={'cap ' + level}
      data-tip={desc}
      aria-label={
        (members ? d.name + ' ' + members.length + ' 个变体' : variantOf(d)) +
        ' ' +
        fmt(id) +
        ' ' +
        (level === 'conditional' && label !== levels[level] ? label + ' · ' : '') +
        (level === 'unknown' && s ? '线索待核' : levels[level]) +
        ' ' +
        desc
      }
      onClick={() => open('精度能力与条件', <Capability d={d} id={id} members={members} />)}
    >
      {named && fmt(id) + ' · '}
      {label}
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
