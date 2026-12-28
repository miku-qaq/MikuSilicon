import { fmt, levels, supports, variantOf } from './catalog'
import type { Device, Support } from './model'
import { Ref, References, useApp } from './ui'

export function supportText(s: Support) {
  return [s.detail, s.instruction, s.input, s.acc, s.output, s.scale, s.layout, s.software]
    .filter(Boolean)
    .join(' · ')
}
function Capability({ d, id, members }: { d: Device; id: string; members?: Device[] }) {
  const rows = supports(d, id)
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
      {!rows.length && (
        <p>
          尚未核实{members ? '这些变体' : '该变体'}的 {fmt(id)}{' '}
          指令与软件路径。不能从相近的格式或同架构的其他产品推定支持。
        </p>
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
  const desc = s ? rows.map(supportText).join(' / ') : '尚无已核实的适用指令或软件路径'
  return (
    <button
      className={'cap ' + level}
      data-tip={desc}
      aria-label={
        (members ? d.name + ' ' + members.length + ' 个变体' : variantOf(d)) +
        ' ' +
        fmt(id) +
        ' ' +
        levels[level] +
        ' ' +
        desc
      }
      onClick={() => open('精度能力与条件', <Capability d={d} id={id} members={members} />)}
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
