import test from 'node:test'
import assert from 'node:assert/strict'
import { binary, cast, decode, encode, fields, neighbors, values } from '../src/precision/codec'
import { scalars, schemes } from '../src/precision/specs'
import { custom, generate, mxScale, quantize } from '../src/precision/quantize'
import { formats, sources } from '../src/precision'
import { packed } from '../src/math'

function close(a: number, b: number, relative = 1e-6) {
  assert.ok(Math.abs(a - b) <= relative * Math.abs(b), a + ' ≠ ' + b)
}
test('低位宽与 16 位格式逐位型往返，包括有符号零和特殊值', () => {
  for (const s of Object.values(scalars).filter((s) => s.width <= 16)) {
    for (let n = 0; n < 2 ** s.width; n++) {
      const bits = binary(n, s.width),
        x = decode(s, bits)
      assert.equal(
        fields(s, bits).reduce((a, [, k]) => a + k, 0),
        s.width,
      )
      const b = encode(s, x)
      if (Number.isNaN(x)) assert.ok(Number.isNaN(decode(s, b)))
      else assert.equal(b, bits, s.name + ' ' + n + ' ' + x)
    }
    if (s.width <= 8) {
      const v = values(s)
      assert.equal(v.at(-1)?.value, s.max)
      assert.equal(v.find((p) => p.value > 0)?.value, s.tiny)
    }
  }
})
test('FP4、FP6 与 ONNX FP8 的原始码字', () => {
  const at = (id: string, b: number) => decode(scalars[id], binary(b, scalars[id].width))
  assert.deepEqual(
    Array.from({ length: 8 }, (_, i) => at('e2m1', i)),
    [0, 0.5, 1, 1.5, 2, 3, 4, 6],
  )
  for (const [id, minimum, maximum] of [
    ['e4m3fn', 2 ** -9, 448],
    ['e4m3fnuz', 2 ** -10, 240],
    ['e5m2', 2 ** -16, 57344],
    ['e5m2fnuz', 2 ** -17, 57344],
    ['e2m3', 1 / 8, 7.5],
    ['e3m2', 1 / 16, 28],
    ['e2m1', 0.5, 6],
  ] as [string, number, number][]) {
    assert.equal(at(id, 1), minimum)
    assert.equal(cast(id, 1e6), maximum)
    assert.equal(cast(id, -1e6), -maximum)
  }
  assert.ok(Number.isNaN(at('e4m3fn', 127)))
  assert.ok(Number.isNaN(at('e4m3fnuz', 128)))
  assert.equal(at('e4m3fn', 0x38), 1)
  assert.equal(at('e4m3fnuz', 0x38), 0.5)
  assert.equal(at('e5m2', 0x7c), Infinity)
  assert.equal(at('e5m2fnuz', 0x7c), 32768)
  assert.equal(at('e8m0', 0), 2 ** -127)
  assert.equal(at('e8m0', 254), 2 ** 127)
  assert.equal(at('e6m2', 0), 2 ** -48)
  assert.equal(at('e6m2', 254), 49152)
  assert.throws(() => cast('e2m1', NaN))
  assert.throws(() => decode(scalars.bf16, '0x04'))
})
test('HiFloat8 按表 2–4 解码，TA 中点远离零', () => {
  const at = (b: number) => decode(scalars.hifloat8, binary(b, 8))
  assert.equal(at(0), 0)
  assert.equal(at(0x08), 1)
  assert.equal(at(0x2e), 14)
  assert.equal(at(1), 2 ** -22)
  assert.equal(at(7), 2 ** -16)
  assert.equal(at(0x7e), 2 ** -15)
  assert.equal(at(0x6e), 32768)
  assert.equal(at(0x6f), Infinity)
  assert.equal(at(0xef), -Infinity)
  assert.ok(Number.isNaN(at(128)))
  assert.equal(cast('hifloat8', 1.0625), 1.125)
  assert.equal(cast('hifloat8', -1.0625), -1.125)
})
test('RNE 邻间中点、下溢、上溢、负零与 NaN', () => {
  assert.equal(cast('e2m1', 0.25), 0)
  assert.equal(cast('e2m1', -0.25), -0)
  assert.equal(cast('e4m3fnuz', -1e-8), 0)
  assert.equal(cast('e2m1', 0.75), 1)
  assert.equal(cast('e2m1', 5), 4)
  assert.equal(cast('int4', -8.9), -8)
  assert.equal(cast('int4', 7.5), 7)
  assert.equal(cast('fp16', 65519.999), 65504)
  assert.equal(cast('fp16', 65520), Infinity)
  assert.equal(cast('fp16', 1 + 2 ** -11 + 2 ** -28), 1 + 2 ** -10)
  for (const [id, e, m] of [
    ['fp64', -1022, 52],
    ['fp32', -126, 23],
    ['fp16', -14, 10],
    ['bf16', -126, 7],
    ['tf32', -126, 10],
  ] as [string, number, number][]) {
    const tiny = 2 ** (e - m)
    assert.equal(cast(id, tiny), tiny)
    assert.equal(cast(id, tiny / 2), 0)
    assert.equal(cast(id, -tiny / 2), -0)
    assert.equal(cast(id, 1 + 2 ** (-m - 1)), 1)
    assert.equal(cast(id, 1 + 3 * 2 ** (-m - 1)), 1 + 2 ** (1 - m))
    assert.ok(Number.isNaN(cast(id, NaN)))
    assert.equal(cast(id, -Infinity), -Infinity)
    assert.equal(neighbors(scalars[id], -1).next, -1 + 2 ** (-m - 1))
    assert.equal(neighbors(scalars[id], 1).next, 1 + 2 ** -m)
    assert.equal(neighbors(scalars[id], 0).prev, -tiny)
    assert.equal(neighbors(scalars[id], scalars[id].max).next, undefined)
  }
})
test('MX 参考取幂、TE 缩放因子、边界、对称 MXINT8 与分块隔离', () => {
  assert.equal(mxScale(7, 6), 1)
  assert.equal(mxScale(7, 6, true), 2)
  assert.equal(mxScale(0, 6), 1)
  assert.equal(mxScale(2 ** -149, 448), 2 ** -127)
  assert.equal(mxScale(511, 448), 1)
  assert.equal(mxScale(511, 448, true), 2)
  const q = quantize([7, 1.25, ...Array(30).fill(0), 12], { id: 'mxfp4' })
  assert.deepEqual(
    q.rows.map((p) => p.local),
    [...Array(32).fill(1), 2],
  )
  assert.equal(q.rows[0].restored, 6)
  assert.equal(q.rows[1].restored, 1)
  assert.equal(q.rows[32].element, 6)
  assert.equal(quantize([511], { id: 'mxfp8' }).rows[0].restored, 448)
  assert.equal(quantize([511], { id: 'mxfp8', te: true }).rows[0].restored, 512)
  assert.equal(quantize([511], { id: 'mxfp8', element: 'e5m2', te: true }).rows[0].local, 2 ** -7)
  const m = quantize([-1.999, 1, 0.5], { id: 'mxint8' })
  assert.deepEqual(
    m.rows.map((p) => p.element),
    [-127, 64, 32],
  )
  assert.deepEqual(
    m.rows.map((p) => p.restored),
    [-127 / 64, 1, 0.5],
  )
})
test('NVFP4 两级缩放因子与 HiFloat4 三级阈值可手算复验', () => {
  const q = quantize([2688, 224, ...Array(14).fill(0), 6, 1.25], { id: 'nvfp4' })
  assert.equal(q.global, 1)
  assert.equal(q.rows[0].local, 448)
  assert.equal(q.rows[1].element, 0.5)
  assert.equal(q.rows[16].local, 1)
  assert.equal(q.rows[17].element, 1)
  assert.equal(q.rows[17].restored, 1)
  const h = quantize([7, 5, 0, 1, 2, 1, 0, 0, 3, 1, 0, 0, 1, 0, 0.5, 0], { id: 'hifloat4' })
  assert.equal(h.rows[0].local, 1)
  assert.deepEqual(
    [0, 4, 8, 12].map((i) => [h.rows[i].micro8, h.rows[i].micro4]),
    [
      [1, 1],
      [1, 0],
      [0, 1],
      [0, 0],
    ],
  )
  assert.deepEqual(
    [0, 1, 4, 8, 12].map((i) => h.rows[i].restored),
    [7, 5, 2, 3, 1],
  )
  assert.equal(h.rmse, 0)
  for (const id of Object.keys(schemes)) {
    const zero = quantize([0, 0], { id })
    assert.equal(zero.mae, 0)
    assert.equal(zero.rmse, 0)
  }
})
test('同一输入可复现，Token、通道、张量与自定义块有独立缩放因子', () => {
  const data = generate('normal', 39, 12)
  assert.deepEqual(data, generate('normal', 39, 12))
  assert.equal(data[13], 12)
  const clean = generate('normal', 39, 0)
  assert.notEqual(clean[13], data[13])
  assert.deepEqual(clean.with(13, 12), data)
  assert.notDeepEqual(data, generate('normal', 40, 12))
  const tiny = [1, ...Array(63).fill(2), 4, ...Array(63).fill(8)]
  assert.equal(quantize(tiny, { id: 'e2m1', granularity: 'token' }).rows[0].scale, 2 / 6)
  assert.equal(quantize(tiny, { id: 'e2m1', granularity: 'channel' }).rows[0].scale, 4 / 6)
  assert.equal(quantize(tiny, { id: 'e2m1', granularity: 'tensor' }).rows[0].scale, 8 / 6)
  const q = quantize(tiny, { id: 'mxfp4', experiment: { width: 4, rule: 'amax' } })
  assert.equal(q.groups, 32)
  close(q.rows[0].restored, 1)
  assert.throws(() => quantize(tiny, { id: 'mxfp4', experiment: { width: 3, rule: 'floor' } }))
  assert.deepEqual(custom('1, -3.5 0，8'), [1, -3.5, 0, 8])
  assert.throws(() => custom('NaN'))
  assert.throws(() => custom('1e-999'))
  assert.throws(() => custom('1,NaN'))
  assert.throws(() => custom(''))
})
test('元数据与存储估算器共享定义，含末块填充和全局量', () => {
  const costs: Record<string, number> = {
    nvfp4: 22,
    mxfp4: 17,
    mxfp8: 33,
    mxfp6: 25,
    mxint8: 33,
    hifloat4: 36,
  }
  for (const [id, bytes] of Object.entries(costs)) {
    const record = formats.find((f) => f.id === id)!
    assert.equal(packed([17], record).total, bytes)
    assert.equal(record.bits, scalars[record.element!].width)
    assert.ok(record.refs.every((ref) => sources.some((s) => s.id === ref)))
  }
})

test('FP16 每一对相邻正有限值的中点与两侧均匹配 Node 24 原生 f16round', () => {
  const reference = (Math as Math & { f16round: (value: number) => number }).f16round
  assert.equal(typeof reference, 'function')
  let lo = 0
  for (let n = 1; n <= 0x7bff; n++) {
    const hi = decode(scalars.fp16, binary(n, 16))
    const midpoint = (lo + hi) / 2
    const delta = (hi - lo) * 2 ** -24
    for (const x of [midpoint - delta, midpoint, midpoint + delta]) {
      assert.equal(cast('fp16', x), reference(x))
      assert.equal(cast('fp16', -x), reference(-x))
    }
    lo = hi
  }
})
