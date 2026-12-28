// Scalar values and block metadata are shared between the encyclopedia and the lab.
type Shape = 'ieee' | 'fn' | 'fnuz' | 'finite' | 'hif8' | 'int' | 'unsigned' | 'fixed'
export type Scalar = {
  id: string
  name: string
  shape: Shape
  width: number
  exponent: number
  fraction: number
  bias: number
  max: number
  normal: number
  tiny: number
}
function float(
  id: string,
  name: string,
  e: number,
  m: number,
  shape: Shape = 'ieee',
  bias = 2 ** (e - 1) - 1,
): Scalar {
  const topExponent = 2 ** e - 1 - bias - Number(shape === 'ieee')
  const topSignificand = 2 - (shape === 'fn' ? 2 : 1) * 2 ** -m
  const normal = 2 ** (1 - bias)
  return {
    id,
    name,
    shape,
    width: 1 + e + m,
    exponent: e,
    fraction: m,
    bias,
    max: 2 ** topExponent * topSignificand,
    normal,
    tiny: normal * 2 ** -m,
  }
}
function other(
  id: string,
  name: string,
  shape: Shape,
  width: number,
  e: number,
  m: number,
  bias: number,
  max: number,
  normal: number,
  tiny: number,
): Scalar {
  return { id, name, shape, width, exponent: e, fraction: m, bias, max, normal, tiny }
}
const list: Scalar[] = [
  float('fp64', 'FP64', 11, 52),
  float('fp32', 'FP32', 8, 23),
  float('tf32', 'TF32', 8, 10), // Numerical model. PTX stores this operand in 32 bits.
  float('fp16', 'FP16', 5, 10),
  float('bf16', 'BF16', 8, 7),
  float('e4m3fn', 'E4M3FN', 4, 3, 'fn'),
  float('e4m3fnuz', 'E4M3FNUZ', 4, 3, 'fnuz', 8),
  float('e5m2', 'E5M2', 5, 2),
  float('e5m2fnuz', 'E5M2FNUZ', 5, 2, 'fnuz', 16),
  other('hifloat8', 'HiFloat8', 'hif8', 8, 0, 0, 0, 32768, 2 ** -15, 2 ** -22),
  float('e2m3', 'E2M3', 2, 3, 'finite'),
  float('e3m2', 'E3M2', 3, 2, 'finite'),
  float('e2m1', 'E2M1', 2, 1, 'finite'),
  other('e1m2', 'E1M2', 'fixed', 4, 0, 2, 0, 1.75, 0.25, 0.25),
  ...[8, 4, 2].map((bits) =>
    other('int' + bits, 'INT' + bits, 'int', bits, 0, 0, 0, 2 ** (bits - 1) - 1, 1, 1),
  ),
  other('e8m0', 'E8M0', 'unsigned', 8, 8, 0, 127, 2 ** 127, 2 ** -127, 2 ** -127),
  other('e6m2', 'E6M2', 'unsigned', 8, 6, 2, 48, 49152, 2 ** -48, 2 ** -48),
]
export const scalars: Record<string, Scalar> = Object.fromEntries(list.map((s) => [s.id, s]))
export interface Scheme {
  id: string
  name: string
  elements: string[]
  block: number
  scaleBits: number
  globalBits?: number
}
const schemesList: Scheme[] = [
  { id: 'mxfp8', name: 'MXFP8', elements: ['e4m3fn', 'e5m2'], block: 32, scaleBits: 8 },
  { id: 'mxfp6', name: 'MXFP6', elements: ['e3m2', 'e2m3'], block: 32, scaleBits: 8 },
  { id: 'mxfp4', name: 'MXFP4', elements: ['e2m1'], block: 32, scaleBits: 8 },
  { id: 'nvfp4', name: 'NVFP4', elements: ['e2m1'], block: 16, scaleBits: 8, globalBits: 32 },
  { id: 'hifloat4', name: 'HiFloat4', elements: ['e1m2'], block: 64, scaleBits: 32 },
  { id: 'mxint8', name: 'MXINT8', elements: ['int8'], block: 32, scaleBits: 8 },
]
export const schemes: Record<string, Scheme> = Object.fromEntries(schemesList.map((s) => [s.id, s]))
