import type { ReactNode } from 'react'
import { quantize, type Quantized } from './quantize'
import { scalars, type Scheme } from './specs'

// The first entry of each pictured block has the same element code. Its
// neighbour sets the local peak. Derive all the labels with the lab's codec.
function sample(scheme: Scheme) {
  const { id, block, elements } = scheme
  const values = Array<number>(block * (id === 'hifloat4' ? 1 : 2)).fill(0)
  if (id === 'hifloat4') {
    values[0] = 12
    values[1] = 14
    values[4] = values[8] = 6
    values[12] = 3
  } else {
    const peak = id === 'mxint8' ? 3 : 2 ** (Math.floor(Math.log2(scalars[elements[0]].max)) + 1)
    values[0] = 3
    values[1] = id === 'nvfp4' ? 12 : peak
    values[block] = id === 'nvfp4' ? 336 : 6
    values[block + 1] = id === 'nvfp4' ? 1344 : peak * 2
  }
  return quantize(values, { id })
}

function MicroRow({ data, size }: { data: Quantized; size: 4 | 8 }) {
  const field = size === 8 ? 'micro8' : 'micro4'
  const count = data.block / size
  return (
    <div className="sdSubgroups">
      <div>
        微指数 {size === 8 ? 'a' : 'b'} · 每 {size} 个元素共享 1 位
      </div>
      <div className="sdMicros">
        {Array.from({ length: count }, (_, i) => (
          <span className="sdMicro" key={i}>
            {data.rows[i * size][field]}
          </span>
        ))}
      </div>
    </div>
  )
}

function Block({ data, index, scaleName }: { data: Quantized; index: number; scaleName: string }) {
  const { block, rows, scheme, global, payload } = data
  const first = rows[block * index]
  const hi = scheme === 'hi'
  const integer = data.recipe.id === 'mxint8'
  const name = hi ? 'S1P2' : scalars[payload].name
  return (
    <div className="sdBlock">
      <div className="sdLocal">
        <span>
          {hi ? '整块' : '块 ' + (index + 1)} · {scaleName}
        </span>
        <b>
          块级缩放因子 <span>s = {first.local}</span>
        </b>
      </div>
      {hi && (
        <>
          <MicroRow data={data} size={8} />
          <MicroRow data={data} size={4} />
        </>
      )}
      {!hi && <div className="sdBranch" aria-hidden="true" />}
      <div className="sdCells" aria-hidden="true">
        {Array.from({ length: block }, (_, i) => (
          <span className="sdCell" key={i} />
        ))}
      </div>
      <div className="sdCaption">
        <span className="sdQ">
          首项 <span className="sdCode">{first.code}</span> → q = {first.element}
        </span>
        <span>
          {block} 个 {name} 元素
        </span>
      </div>
      <div className="sdMath">
        <span className="sdQ">{first.element}</span>
        {integer && ' × 2⁻⁶'} × <span className="sdS">{first.local}</span>
        {scheme === 'nv' && (
          <>
            {' '}
            × <span className="sdG">{global}</span>
          </>
        )}
        {hi && (
          <>
            {' '}
            × 2
            <sup>
              ({first.micro8} + {first.micro4})
            </sup>
          </>
        )}
        {' = '}
        <strong className="sdValue">{first.restored}</strong>
      </div>
    </div>
  )
}

function Derivation({ data, scheme }: { data: Quantized; scheme: Scheme }) {
  const { block, rows, global, payload } = data
  const peak = Math.max(...rows.map((r) => r.original))
  const bits = block * scalars[payload].width
  return (
    <details className="sdDetails">
      <summary>缩放因子怎么算？</summary>
      {data.scheme === 'nv' ? (
        <>
          <div>
            张量峰值为 {peak}，所以 g = {peak} ÷ (6 × 448) = {global}。
          </div>
          <div>
            两个块的峰值分别为 {rows[1].original} 和 {peak}。各自除以 6g，得到 {rows[0].local} 和{' '}
            {rows[block].local}，都可用 E4M3FN 精确表示。
          </div>
        </>
      ) : data.scheme === 'hi' ? (
        <>
          <div>
            块峰值 {peak} 乘以 1/7，得到块级缩放因子 s = {rows[0].local}。前 8 项的峰值除以 s 得到 7，达到阈值
            4，所以 a = 1。前 4 项的峰值除以 s × 2ᵃ 得到 3.5，达到阈值 2，所以 b = 1。
          </div>
          <div>块级缩放因子占 8 位，两层微指数分别占 8 位和 16 位。</div>
        </>
      ) : (
        <>
          <div>
            取块峰值与元素正上界各自的二进制指数，相减后用作 2 的幂次。两个块的峰值分别为 {rows[1].original}{' '}
            和 {peak}，元素正上界为 {scheme.id === 'mxint8' ? '127/64' : scalars[payload].max}
            ，所以两块的缩放因子分别为 {rows[0].local} 和 {rows[block].local}。
          </div>
          {scheme.id === 'mxint8' && <div>q 表示补码整数，乘 2⁻⁶ 后得到定点值。</div>}
        </>
      )}
      <div>
        按逻辑位宽，每块共 {bits + scheme.scaleBits} 位，含 {bits} 位元素和 {scheme.scaleBits} 位共享信息
        {scheme.globalBits ? '，张量级缩放因子另占 ' + scheme.globalBits + ' 位' : ''}。未计对齐填充。
      </div>
    </details>
  )
}

export function ScaleDiagram({
  scheme,
  scaleName,
  children,
}: {
  scheme: Scheme
  scaleName: string
  children: ReactNode
}) {
  const data = sample(scheme)
  const nv = data.scheme === 'nv'
  const hi = data.scheme === 'hi'
  const query = new URLSearchParams({
    tab: 'scaling',
    lab_kind: 'manual',
    lab_index: '0',
    lab_data: data.rows.map((r) => r.original).join(' '),
  })
  return (
    <div className="scaleDiagram" role="group" aria-label={scheme.name + ' 缩放与还原示例'}>
      <div className="sdHeading">
        <b>{nv ? '两级缩放' : hi ? '三级缩放' : '分块缩放'}示例</b>
        <span>
          还原值 = <b className="sdQ">q</b>
          {scheme.id === 'mxint8' && ' × 2⁻⁶'} × <b className="sdS">s</b>
          {nv && (
            <>
              {' '}
              × <b className="sdG">g</b>
            </>
          )}
          {hi && (
            <>
              {' '}
              × 2<sup>(a + b)</sup>
            </>
          )}
        </span>
      </div>
      {nv && (
        <>
          <div className="sdGlobal">
            <span>FP32 · 全张量共享</span>
            <b>张量级缩放因子 g = {data.global}</b>
          </div>
          <div className="sdBranch sdSplit" aria-hidden="true" />
        </>
      )}
      <div className="sdBlocks">
        {Array.from({ length: data.groups }, (_, i) => (
          <Block key={i} data={data} index={i} scaleName={scaleName} />
        ))}
      </div>
      <div className="sdLayouts">{children}</div>
      <div className="sdActions">
        {/* Start with clean lab defaults, even if an earlier experiment set overrides. */}
        {typeof window !== 'undefined' && (
          <a className="sdLab" target="_self" href={'/formats/' + scheme.id + '?' + query}>
            复现实验 →
          </a>
        )}
        <Derivation key={scheme.id} data={data} scheme={scheme} />
      </div>
    </div>
  )
}
