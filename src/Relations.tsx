import { SiliconMap } from './SiliconMap'
import { useState } from 'react'
import { ChevronRight, Cpu, Braces, Layers3, Network, ArrowRight } from 'lucide-react'
import type { Arch } from './model'
import { products as devices, normalized, fmt, unique } from './catalog'
import { Section, Empty } from './ui'
export function CrossIndex() {
  const [q, set] = useState('')
  const chips = unique(devices.map((d) => d.chip).filter((s): s is string => !!s)).filter((s) =>
    normalized(s).includes(normalized(q)),
  )
  const isa = unique(
    devices.flatMap((d) => d.support.map((s) => s.instruction)).filter((s): s is string => !!s),
  ).filter((s) => normalized(s).includes(normalized(q)))
  return (
    <section id="index">
      <Section title="芯片与指令索引">
        <input
          aria-label="查找芯片与指令"
          type="search"
          placeholder="如 GB100 或 tcgen05"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
      </Section>
      {!!chips.length && (
        <div className="row">
          {chips.map((chip) => (
            <a key={chip} className="chip" href={'/hardware?chip=' + encodeURIComponent(chip)}>
              {chip} <small>{devices.filter((d) => d.chip === chip).length}</small>
            </a>
          ))}
        </div>
      )}
      {!!isa.length && (
        <div className="instructionList">
          {isa.map((instruction) => {
            const related = devices.filter((d) => d.support.some((s) => s.instruction === instruction))
            const ids = unique(
              related.flatMap((d) =>
                d.support.filter((s) => s.instruction === instruction).map((s) => s.format),
              ),
            )
            return (
              <a href={'/matrix?instruction=' + encodeURIComponent(instruction)} key={instruction}>
                <div>
                  <b className="mono">{instruction}</b>
                  <small>{ids.map(fmt).join(' · ')}</small>
                </div>
                <span>
                  {related.length} 个变体 <ChevronRight size={15} />
                </span>
              </a>
            )
          })}
        </div>
      )}
      {!chips.length && !isa.length && <Empty />}
    </section>
  )
}
export function ArchitectureMap({ a }: { a: Arch }) {
  const groups = [
    { key: 'isa', label: '指令与编程模型', value: a.isa, Icon: Braces },
    { key: 'units', label: '核心计算单元', value: a.units, Icon: Cpu },
    { key: 'memory', label: '存储层次', value: a.memory, Icon: Layers3 },
    { key: 'link', label: '对外互联', value: a.link, Icon: Network },
  ]
  return (
    <>
      <SiliconMap a={a} />
      <details className="layerDetails">
        <summary>展开全部层级</summary>
        {groups.map((g) => (
          <p key={g.key}>
            <strong>{g.label}　</strong>
            {g.value}
          </p>
        ))}
      </details>
    </>
  )
}
