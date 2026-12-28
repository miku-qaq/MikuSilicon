import type { ReactNode } from 'react'
import { fields, encode } from './codec'
import { scalars, schemes } from './specs'
import { fieldColor } from './fieldColor'
import type { Format } from '../model'

// Use the encoder's field order and colour indexes, including when an unsigned
// format omits the sign. Block scales are separate from the element layout.
export function bitLayouts(id: string) {
  const scheme = schemes[id]
  return (scheme?.elements ?? [id])
    .map((element) => {
      const scalar = scalars[element]
      if (!scalar) return null
      const example = scalar.shape === 'hif8' ? encode(scalar, 5) : ''
      const parts = fields(scalar, example)
        .map(([name, width]) => ({ name, width, index: fieldColor(name) }))
        .filter((part) => part.width > 0)
      const title = scheme
        ? (id === 'hifloat4' ? 'S1P2' : scalar.name) + ' 元素'
        : example
          ? '变长编码示例 · 数值 5 的位型 ' + example
          : id === 'tf32'
            ? '19 位逻辑字段 · 32 位存储'
            : ''
      return { element, width: scalar.width, title, parts }
    })
    .filter((row) => row !== null)
}

// The legend replaces only the facts already stated verbatim by its fields.
export function encodingRows(f: Format) {
  const [first, ...rest] = f.encoding
  const [layout] = bitLayouts(f.id)
  const text = layout?.parts.map(({ name, width }) => name + ' ' + width + ' 位').join(' · ')
  return first?.label === '字段宽度' && text === first.value
    ? { widthFact: first, facts: rest }
    : { facts: f.encoding }
}

export function FormatDiagram({ format, source }: { format: Format; source?: ReactNode }) {
  const layouts = bitLayouts(format.id)
  if (!layouts.length) return null
  return (
    <div className="formatDiagram">
      {layouts.map(({ element, title, width, parts }) => (
        <figure key={element} aria-label={format.name + ' 位布局，从高位到低位'}>
          {title && <div className="fdTitle">{title}</div>}
          <div
            className="fdStrip"
            aria-hidden="true"
            style={{ gridTemplateColumns: 'repeat(' + width + ', minmax(0,1fr))' }}
          >
            {parts.flatMap(({ index, width }) =>
              Array.from({ length: width }, (_, i) => (
                <span key={index + '-' + i} className={'fdPart' + index} />
              )),
            )}
          </div>
          <figcaption>
            <span className="fdKeys">
              {parts.map(({ name, width, index }, i) => (
                <span key={name} className={'fdPart' + index}>
                  <i aria-hidden="true" />
                  {name} <b>{width}</b> 位{i === parts.length - 1 && source}
                </span>
              ))}
            </span>
            <span className="fdOrder">高位 → 低位</span>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
