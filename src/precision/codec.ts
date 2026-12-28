import { type Scalar, scalars } from './specs'

const view = new DataView(new ArrayBuffer(8))
export function binary(n: number, bits: number) {
  return n.toString(2).padStart(bits, '0')
}
export function floorLog2(x: number) {
  // log2 just below a power of two may round up. IEEE's exponent field is exact.
  view.setFloat64(0, x)
  const e = (view.getUint16(0) >>> 4) & 2047
  return e === 0 ? Math.floor(Math.log2(x * 2 ** 54)) - 54 : e - 1023
}
function nearestEven(x: number) {
  const lo = Math.floor(x)
  return x - lo === 0.5 ? lo + (lo % 2) : Math.round(x)
}
// HiFloat8 Table 2-4. The hidden exponent magnitude bit is independent of its sign.
function hiFields(magnitude: number) {
  const d = magnitude < 16 ? 0 : magnitude < 32 ? 1 : magnitude < 64 ? 2 : magnitude < 96 ? 3 : 4
  const tag = d === 0 ? 4 : d === 1 ? 3 : 2
  const fraction = 7 - tag - d
  const leading = 2 ** (d - 1)
  const raw = (magnitude >> fraction) % 2 ** d
  const exponent = d ? (raw >= leading ? -1 : 1) * (leading + (raw % leading)) : 0
  return { tag, fraction, exponent, d }
}
function hiDecode(n: number) {
  const sign = n >= 128 ? -1 : 1
  const mag = n % 128
  if (mag === 0) return n === 128 ? NaN : 0
  if (mag < 8) return sign * 2 ** (mag - 23)
  if (mag === 111) return sign * Infinity
  const { fraction, exponent } = hiFields(mag)
  return sign * 2 ** exponent * (1 + (mag % 2 ** fraction) / 2 ** fraction)
}
function decodeSmall(s: Scalar, n: number): number {
  const cut = 2 ** (s.width - 1)
  const magnitude = n % cut
  const sign = n >= cut ? -1 : 1
  const unit = 2 ** s.fraction
  if (s.shape === 'hif8') return hiDecode(n)
  if (s.shape === 'int') return n >= cut ? n - 2 * cut : n
  if (s.shape === 'fixed') return (sign * magnitude) / unit
  if (s.shape === 'unsigned')
    return n === 255 ? NaN : 2 ** (Math.floor(n / unit) - s.bias) * (1 + (n % unit) / unit)
  if (s.shape === 'fnuz' && n === cut) return NaN
  if (s.shape === 'fn' && magnitude === cut - 1) return NaN
  const e = Math.floor(magnitude / unit),
    fraction = (magnitude % unit) / unit
  if (s.shape === 'ieee' && e === 2 ** s.exponent - 1) return fraction === 0 ? sign * Infinity : NaN
  return e ? sign * 2 ** (e - s.bias) * (1 + fraction) : sign * s.normal * fraction
}
export function decode(s: Scalar, bits: string): number {
  if (bits.length !== s.width || !/^[01]+$/.test(bits)) throw new Error('位型宽度或字符不合法')
  if (s.id === 'fp64') {
    view.setBigUint64(0, BigInt('0b' + bits))
    return view.getFloat64(0)
  }
  return decodeSmall(s, parseInt(bits, 2))
}
export type RangePoint = { value: number; code: number }
const tables = new Map<string, RangePoint[]>()
export function values(s: Scalar) {
  if (s.width > 8) throw new Error('只枚举 ≤ 8 位的编码')
  if (!tables.has(s.id)) {
    const table = Array.from({ length: 2 ** s.width }, (_, code) => ({ code, value: decodeSmall(s, code) }))
      .filter((x) => Number.isFinite(x.value) && !Object.is(x.value, -0))
      .sort((a, b) => a.value - b.value)
    tables.set(s.id, table)
  }
  return tables.get(s.id)!
}
function lowerBound(table: RangePoint[], x: number) {
  let l = 0,
    r = table.length
  while (l < r) {
    const i = (l + r) >>> 1
    if (table[i].value < x) l = i + 1
    else r = i
  }
  return l
}
// Exact midpoint comparisons for small binary encodings. Choose the even LSB on ties,
// except HiF8 §3.1 (ties away) and MX TE scale selection (implemented in quantize.ts).
function smallCode(s: Scalar, x: number): number {
  if (Number.isNaN(x)) {
    if (s.shape === 'ieee') return 126
    if (s.shape === 'fn') return 127
    if (s.shape === 'fnuz' || s.shape === 'hif8') return 128
    if (s.shape === 'unsigned') return 255
    throw new Error(s.name + ' 没有 NaN 位型')
  }
  if (!Number.isFinite(x)) {
    if (s.shape === 'hif8' || s.shape === 'ieee') return (x < 0 ? 128 : 0) + (s.shape === 'hif8' ? 111 : 124)
    return x < 0 ? values(s)[0].code : values(s).at(-1)!.code
  }
  const table = values(s)
  const i = lowerBound(table, x)
  if (!i) return table[0].code
  if (i === table.length) return table.at(-1)!.code
  const a = table[i - 1],
    b = table[i],
    mid = (a.value + b.value) / 2
  const up = x === mid ? (s.shape === 'hif8' ? x > 0 : a.code % 2 === 1) : x > mid
  const best = up ? b : a
  if (best.value === 0 && (x < 0 || Object.is(x, -0)) && ['fn', 'ieee', 'finite', 'fixed'].includes(s.shape))
    return 2 ** (s.width - 1)
  return best.code
}
export function encode(s: Scalar, x: number): string {
  if (s.width <= 8) return binary(smallCode(s, x), s.width)
  if (s.id === 'fp64') {
    view.setFloat64(0, x)
    return view.getBigUint64(0).toString(2).padStart(64, '0')
  }
  if (s.id === 'fp32') {
    view.setFloat32(0, x)
    return binary(view.getUint32(0), 32)
  }
  const sign = x < 0 || Object.is(x, -0) ? '1' : '0'
  const overflow = (2 ** s.exponent - 1) * 2 ** s.fraction
  if (!Number.isFinite(x))
    return sign + binary(overflow + (Number.isNaN(x) ? 2 ** (s.fraction - 1) : 0), s.width - 1)
  const mag = Math.abs(x)
  // Avoid double rounding via FP32 for FP16 and BF16.
  const e = mag < s.normal ? 1 - s.bias : floorLog2(mag)
  const raw = (e + s.bias - 1) * 2 ** s.fraction + nearestEven(mag / 2 ** (e - s.fraction))
  return sign + binary(Math.min(raw, overflow), s.width - 1)
}
export function cast(id: string, x: number): number {
  const s = scalars[id]
  if (s.width <= 8) return decodeSmall(s, smallCode(s, x))
  return decode(s, encode(s, x))
}
export function fields(s: Scalar, bits: string): [string, number][] {
  if (s.shape === 'int') return [['补码', s.width]]
  if (s.shape === 'fixed')
    return [
      ['符号', 1],
      ['整数', 1],
      ['小数', 2],
    ]
  if (s.shape === 'hif8') {
    const { tag, d, fraction } = hiFields(parseInt(bits.slice(1), 2))
    return [
      ['符号', 1],
      ['前缀 D', tag],
      ['指数', d],
      ['尾数', fraction],
    ]
  }
  return [
    ['符号', Number(s.shape !== 'unsigned')],
    ['指数', s.exponent],
    ['尾数', s.fraction],
  ]
}
export function neighbors(s: Scalar, x: number) {
  const bits = encode(s, x),
    value = decode(s, bits)
  if (s.width <= 8) {
    const list = values(s),
      pos = lowerBound(list, value)
    return { bits, value, prev: list[pos - 1]?.value, next: list[pos + 1]?.value }
  }
  if (!Number.isFinite(value))
    return { bits, value, prev: value > 0 ? s.max : undefined, next: value < 0 ? -s.max : undefined }
  const n = BigInt('0b' + bits)
  function adjacent(delta: bigint) {
    if (value === 0) return delta < 0 ? -s.tiny : s.tiny
    const next = decode(s, (n + (value > 0 ? delta : -delta)).toString(2).padStart(s.width, '0'))
    return Number.isFinite(next) ? next : undefined
  }
  return { bits, value, prev: adjacent(-1n), next: adjacent(1n) }
}
