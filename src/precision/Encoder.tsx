import { useMemo } from 'react'
import { FlipHorizontal2 } from 'lucide-react'
import { fieldColor } from './fieldColor'
import { cast, decode, encode, fields } from './codec'
import { scalars, schemes, type Scalar } from './specs'
import { quantize, type Quantized } from './quantize'
import { Elements, Field, Footer, Grid, Header, labels, num, pick, useLab } from './common'
import './encoder-context.css'

function classify(s: Scalar, x: number, bits: string) {
  if (Number.isNaN(x)) return 'NaN · 非数值位型'
  if (!Number.isFinite(x)) return (x > 0 ? '正' : '负') + '无穷'
  if (x === 0) return Object.is(x, -0) ? '负零' : '零'
  if (s.shape === 'int') return '二进制补码'
  if (s.shape === 'fixed') return '符号与幅度 · 间隔 0.25'
  if (s.shape === 'unsigned') return '无符号缩放因子'
  if (Math.abs(x) < s.normal) return s.shape === 'hif8' ? 'DML · 扩展指数' : '非正规数 · 无隐含首位 1'
  if (s.shape === 'hif8') return '正规数 · 前缀决定指数与尾数宽度'
  return '正规数 · 实际指数 ' + (parseInt(bits.slice(1, 1 + s.exponent), 2) - s.bias)
}
function parse(raw: string) {
  const x = raw.trim()
  if (/^nan$/i.test(x)) return NaN
  if (/^[+-]?(inf(inity)?|∞)$/i.test(x)) return x[0] === '-' ? -Infinity : Infinity
  if (!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(x))
    throw new Error('请输入十进制数、科学记数法、Infinity 或 NaN。')
  const n = Number(x)
  if (!Number.isFinite(n)) throw new Error('上溢，输入超过 binary64 的有限范围。')
  if (n === 0 && /[1-9]/.test(x.split(/e/i)[0])) throw new Error('下溢，输入小于 binary64 的可表示范围。')
  return n
}
function sample(s: Scalar, x: number) {
  try {
    const bits = encode(s, x)
    return { bits, value: decode(s, bits) }
  } catch {
    return undefined
  }
}
function blockInput(label: string, raw: string) {
  let x: number
  try {
    x = parse(raw)
  } catch {
    throw new Error(label + ' · 请输入有限的十进制数，可用科学记数法。')
  }
  if (!Number.isFinite(x) || Math.abs(x) > 1e30 || (x !== 0 && Math.abs(x) < 1e-30))
    throw new Error(label + ' · 请输入 0 或绝对值在 1e−30 至 1e30 之间的数。')
  return x
}
function calculate(format: string, state: Record<string, string>, s: Scalar, element: string) {
  const x = schemes[format] ? blockInput('十进制输入', state.value) : parse(state.value)
  let q: Quantized | undefined
  if (schemes[format]) {
    const peer = blockInput('块内另一元素', state.peer)
    q = quantize([x, peer, ...new Array(schemes[format].block - 2).fill(0)], { id: format, element })
  } else if (s.shape === 'unsigned' && x < 0) throw new Error('缩放因子为无符号格式，请使用非负输入。')
  const canonical = q?.rows[0].code ?? encode(s, x)
  const scale = q?.rows[0].scale ?? 1
  const bits = state.bits.length === s.width && /^[01]+$/.test(state.bits) ? state.bits : canonical
  const y = decode(s, bits)
  const restored = y * scale
  const err = Number.isFinite(x) && Number.isFinite(restored) ? Math.abs(restored - x) : undefined
  const rel = x === 0 || err === undefined ? undefined : err / Math.abs(x)
  const actual = q?.rows[0].normalized ?? x
  const min = s.shape === 'int' ? -s.max - 1 : -s.max
  const status =
    bits !== canonical
      ? '已翻转位型'
      : !Number.isFinite(x)
        ? '特殊输入'
        : x !== 0 && restored === 0
          ? '下溢至零'
          : !Number.isFinite(restored)
            ? '上溢至无穷'
            : s.shape === 'unsigned' && x < s.tiny
              ? '钳到最小值'
              : actual < min || actual > s.max
                ? '超出有限范围'
                : err === 0
                  ? '精确表示'
                  : '已舍入'
  return { x, q, bits, canonical, y, restored, err, rel, status }
}
function PeerBlock({ q }: { q: Quantized }) {
  const [first, peer] = q.rows
  // Block peaks are taken after the same input conversion as in the lab.
  const peak = Math.fround(Math.max(Math.abs(first.original), Math.abs(peer.original)))
  const hi = q.scheme === 'hi'
  const mx = q.scheme === 'mx'
  const integer = q.recipe.id === 'mxint8'
  const local = num(first.local, 9)
  return (
    <div className="pl-peer-block" aria-live="polite" aria-atomic="true">
      <span>
        {q.block} 项{' '}
        <code>
          [{num(first.original, 17)}, {num(peer.original, 17)}, 0, …]
        </code>
      </span>
      <span>
        {hi ? 'BF16' : 'FP32'} 最大绝对值 <code>{num(hi ? cast('bf16', peak) : peak, 9)}</code>
      </span>
      {mx ? (
        <span>
          E8M0 块级缩放因子 <code>{local}</code>
        </span>
      ) : hi ? (
        <>
          <span>
            E6M2 块级缩放因子 <code>{peak === 0 ? '2⁻⁴⁸（最小值）' : local}</code>
          </span>
          <span>
            微指数缩放因子{' '}
            <code>
              2^({first.micro8} + {first.micro4})
            </code>
          </span>
        </>
      ) : (
        <span>
          张量级缩放因子 <code>{num(q.global, 9)}</code> × 块级缩放因子 <code>{local}</code>
        </span>
      )}
      {integer && (
        <span>
          隐式缩放因子 <code>2⁻⁶（1/64）</code>
        </span>
      )}
      {(!mx || integer) && (
        <span>
          有效缩放因子 <code>{num(first.scale, 9)}</code>
        </span>
      )}
    </div>
  )
}
export default function Encoder({ format }: { format: string }) {
  const { state, update, reset } = useLab({ value: '1.375', bits: '', peer: '6', element: '' })
  const def = schemes[format]
  const element = def ? pick(state.element, def.elements, def.elements[0]) : format
  const s = scalars[element]
  const result = useMemo(() => {
    try {
      return calculate(format, state, s, element)
    } catch (e) {
      return e as Error
    }
  }, [format, state, s, element])
  const input = (v: string) => update({ value: v, bits: '' })
  const preset = def
    ? ['0', '0.125', '1.375', '6', '−2.5']
    : s.shape === 'unsigned'
      ? ['0', '1', '3.5', 'NaN']
      : ['0', '−0', '0.1', '1.375', '∞', 'NaN']
  return (
    <>
      <Header title="浮点编码器" reset={reset} />
      <div className="pl-controls">
        <Field label="十进制输入">
          <input
            autoComplete="off"
            spellCheck={false}
            maxLength={100}
            value={state.value}
            onChange={(e) => input(e.target.value)}
          />
        </Field>
        <Elements id={format} value={element} onChange={(v) => update({ element: v, bits: '' })} />
        {def && (
          <Field label="块内另一元素">
            <input
              aria-describedby="peer-hint"
              autoComplete="off"
              spellCheck={false}
              maxLength={100}
              value={state.peer}
              onChange={(e) => update({ peer: e.target.value, bits: '' })}
            />
          </Field>
        )}
        <div className="pl-presets" role="group" aria-label={def ? '首项预设' : '输入预设'}>
          {def && <span className="pl-first-presets">首项预设</span>}
          {preset.map((p) => (
            <button key={p} onClick={() => input(p.replace('−', '-'))}>
              {p}
            </button>
          ))}
        </div>
        {def && (
          <div className="pl-peer-context">
            <p className="pl-context" id="peer-hint">
              「块内另一元素」是同一块里的第二个数，其余 {def.block - 2}{' '}
              项补零。它与首项共享缩放因子，改变它可能影响首项的编码和误差。
            </p>
            {!(result instanceof Error) && result.q && <PeerBlock q={result.q} />}
          </div>
        )}
      </div>
      {result instanceof Error ? (
        <p role="alert" className="pl-warning">
          {result.message}
        </p>
      ) : (
        <>
          <div className="pl-bits">
            <div className="pl-inline">
              <b>{s.name}</b>
              <code>
                0x
                {BigInt('0b' + result.bits)
                  .toString(16)
                  .padStart(Math.ceil(s.width / 4), '0')
                  .toUpperCase()}
              </code>
              <small>{classify(s, result.y, result.bits)}</small>
              <span className="pl-grow" />
              {result.bits !== result.canonical && (
                <button className="pl-action" onClick={() => update({ bits: '' })}>
                  <FlipHorizontal2 />
                  恢复编码
                </button>
              )}
            </div>
            <div className="pl-fieldbits">
              {fields(s, result.bits).map(([label, n], index, all) => {
                const offset = all.slice(0, index).reduce((a, b) => a + b[1], 0)
                return (
                  n > 0 && (
                    <div key={label} className={'pl-segment pl-part' + fieldColor(label)}>
                      <span>
                        {label} · {n} 位
                      </span>
                      <div>
                        {Array.from(result.bits.slice(offset, offset + n), (bit, j) => {
                          const pos = offset + j
                          return (
                            <button
                              key={pos}
                              aria-pressed={bit === '1'}
                              aria-label={label + '第 ' + (j + 1) + ' 位，当前 ' + bit + '，点击翻转'}
                              onClick={() =>
                                update({
                                  bits:
                                    result.bits.slice(0, pos) +
                                    (bit === '1' ? '0' : '1') +
                                    result.bits.slice(pos + 1),
                                })
                              }
                            >
                              {bit}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                )
              })}
            </div>
            <small>
              点按任意位切换 0 / 1。{def && '翻转位型时缩放因子不变。'}误差始终相对十进制输入计算。
              {s.id === 'tf32' ? '此处按 19 位逻辑精度演示，内部布局由实现定义。' : ''}
            </small>
          </div>
          <Grid
            items={[
              [def ? '还原值' : '表示值', num(result.restored, 17)],
              ['绝对误差', num(result.err)],
              ['相对误差', result.rel === undefined ? '—' : num(result.rel * 100) + '%'],
              ['转换状态', result.status],
            ]}
          />
          {result.q && (
            <p className="pl-equation">
              <span>
                {result.q.rows[0].scale === 0 ? (
                  '全零块，归一化值取 0'
                ) : (
                  <>
                    {result.q.scheme === 'hi' ? 'BF16 归一化' : '归一化'}{' '}
                    <strong>
                      {num(result.x, 17)} ÷ {num(result.q.rows[0].scale, 9)} →{' '}
                      {num(result.q.rows[0].normalized, 9)}
                    </strong>
                  </>
                )}
              </span>
              <span>
                {result.bits !== result.canonical ? '翻位后还原' : '还原'}{' '}
                <strong>
                  {num(result.y)} × {num(result.q.rows[0].scale, 9)} → {num(result.restored, 9)}
                </strong>
              </span>
            </p>
          )}
          <div className="pl-scroll">
            <table className="pl-table">
              <caption>同一输入的独立元素编码</caption>
              <thead>
                <tr>
                  <th>编码</th>
                  <th>位型</th>
                  <th>表示值</th>
                  <th>绝对误差</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(new Set([element, 'bf16', 'fp16', 'e4m3fn', 'e5m2', 'e2m1'])).map((id) => {
                  const p = sample(scalars[id], result.x)
                  return (
                    <tr key={id}>
                      <th>
                        <a
                          href={
                            '/formats/' + id + '?tab=encoder&lab_value=' + encodeURIComponent(state.value)
                          }
                        >
                          {labels[id]}
                        </a>
                      </th>
                      <td>{p?.bits ?? '无对应位型'}</td>
                      <td>{num(p?.value, 17)}</td>
                      <td>
                        {num(
                          p && Number.isFinite(result.x) && Number.isFinite(p.value)
                            ? Math.abs(p.value - result.x)
                            : undefined,
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="pl-note">
        十进制先解析为 binary64。零输入或非有限值的相对误差记作“—”。HiFloat8
        中点远离零，其余中点取偶。低位宽有限输入越界饱和，E5M2 的显式无穷保留无穷。
      </p>
      <Footer id={format} explore />
    </>
  )
}
