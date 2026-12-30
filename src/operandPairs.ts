import type { Device, Support } from './model'
import { projection, proofFor, type Proof } from './matrixView'
import { scopeOf } from './scope'
import { schemes, type Scheme } from './precision/specs'

// These describe matrix operands. A CANN E1M2 block has the geometry of
// MXFP4, but the OCP MXFP4 element is E2M1. Nor does it use MXHiF4 metadata.
export const operandSchemes: Record<string, Scheme> = {
  mxfp8: schemes.mxfp8,
  mxfp6: schemes.mxfp6,
  mxfp4: schemes.mxfp4,
  nvfp4: schemes.nvfp4,
  'e1m2-e8m0': { id: 'e1m2-e8m0', name: 'E1M2 + E8M0', elements: ['e1m2'], block: 32, scaleBits: 8 },
  hifloat4: { ...schemes.hifloat4, name: 'MXHiF4' },
}
export function schemeLabel(id: string) {
  return operandSchemes[id]?.name ?? id
}
export function schemeHint(id: string) {
  return id === 'e1m2-e8m0' ? 'E8M0 / 32' : schemeLabel(id)
}
export function validOperand(id: string, scheme?: string) {
  return scheme === undefined || !!operandSchemes[scheme]?.elements.includes(id)
}

export interface OperandPair {
  device: string
  scope: ReturnType<typeof scopeOf>
  left: string
  right: string
  leftScheme?: string
  rightScheme?: string
  instruction: string
  acc?: string
  output?: string
  scale?: string
  layout?: string
  proof: Proof
  refs: string[]
}
export interface PairQuery {
  lhs: string
  rhs: string
  scaling: string
}

export function pairMatch(p: OperandPair, q: PairQuery) {
  const scheme = q.scaling
  return (
    (!q.lhs || q.lhs === p.left) &&
    (!q.rhs || q.rhs === p.right) &&
    (!scheme ||
      (scheme === 'none'
        ? !p.leftScheme && !p.rightScheme
        : scheme === 'block'
          ? !!(p.leftScheme || p.rightScheme)
          : scheme === p.leftScheme || scheme === p.rightScheme))
  )
}

const fp8 = ['e4m3fn', 'e5m2']
const fp6 = ['e2m3', 'e3m2']
const low = [...fp8, ...fp6, 'e2m1']
const mxf = (id: string) => (fp8.includes(id) ? 'mxfp8' : fp6.includes(id) ? 'mxfp6' : 'mxfp4')
// Never infer a Cartesian product from two independently supported formats.
// Use the two operand fields of an instruction or a named pair table.
export function operandPairs(d: Device, instruction = ''): OperandPair[] {
  const scope = scopeOf(d)
  const pairs: OperandPair[] = []
  const entries = projection(d, 'native', instruction).support.filter(
    (s) => s.level === 'matrix' && s.instruction && s.input,
  )
  const direct = (id: string) => entries.find((s) => s.format === id)
  const nvidia = d.vendor === 'NVIDIA'
  const amd = d.vendor === 'AMD'
  const ascend = d.vendor === '华为'
  function add(
    s: Support,
    left: string,
    right: string,
    leftScheme?: string,
    rightScheme?: string,
    other?: Support,
  ) {
    if (!s.instruction) return
    pairs.push({
      device: d.id,
      scope,
      left,
      right,
      leftScheme,
      rightScheme,
      instruction: s.instruction,
      acc: s.acc,
      output: s.output,
      scale: s.scale,
      layout: s.layout,
      proof: proofFor(d, s),
      refs: [...new Set([...s.refs, ...(other?.refs ?? [])])],
    })
  }
  for (const s of entries) {
    const id = s.format,
      op = s.instruction!
    const hcu = d.vendor === '海光' && op === 'LIT MMAC' && s.refs.includes('v-h-f8')
    const mm = ascend && ['Mmad', 'MmadMx'].includes(op)
    const mfma = amd && op.startsWith('V_MFMA_') && op.endsWith('F8F6F4')
    const ptx = nvidia && s.refs.includes('nv-ptx')
    if (id === 'mxfp4' || id === 'nvfp4') {
      const elements = mm && id === 'mxfp4' ? ['e2m1', 'e1m2'] : ['e2m1']
      const scheme = (a: string) => (a === 'e1m2' ? 'e1m2-e8m0' : id)
      if (mm || mfma || ptx)
        for (const a of elements) for (const b of elements) add(s, a, b, scheme(a), scheme(b))
    } else if (id === 'hifloat4' && mm && s.refs.includes('v-asc-c-hif4-layout')) {
      add(s, 'e1m2', 'e1m2', id, id)
    } else if (id === 'mxfp8' || id === 'mxfp6') {
      const elements = id === 'mxfp8' ? fp8 : fp6
      if (mm || mfma || ptx) for (const a of elements) for (const b of elements) add(s, a, b, id, id)
    } else if (
      (fp8.includes(id) && (hcu || mm || mfma || (ptx && op === 'mma.sync.aligned.m16n8k32'))) ||
      (fp6.includes(id) && mfma)
    ) {
      for (const b of fp8.includes(id) ? fp8 : fp6) {
        const other = direct(b)
        if (other && other.instruction === op) add(s, id, b, undefined, undefined, other)
      }
    } else if (amd && id === 'tf32' && op === 'V_MFMA_F32_*_XF32') {
      add({ ...s, layout: '输入寄存器为 FP32，乘法按 XF32 舍入到 10 位尾数。' }, id, id)
    } else if (
      s.input!.includes(' × ') ||
      (mfma && id === 'e2m1') ||
      (ptx && ['int4', 'int8'].includes(id))
    ) {
      // A new mixed signature must be audited before it can be treated as a homogeneous pair.
      const [a, b] = s.input!.split(' × ')
      if (a === b || (mfma && id === 'e2m1') || (ptx && ['int4', 'int8'].includes(id))) add(s, id, id)
    }
  }
  // CDNA 4 ISA §7.1.5 assigns the A and B format independently to CBSZ and BLGP.
  // PTX mma and tcgen05 .kind::[mx]f8f6f4 likewise encode independent operands.
  // Use a single representative for a given pair: packed MXFP4 has a separate K=64 route.
  if (amd || nvidia)
    for (const useScale of [false, true]) {
      const route = direct(useScale ? 'mxfp8' : 'e2m1')
      if (!route?.instruction) continue
      const cdna =
        amd &&
        route.refs.includes('v-cdna-isa4') &&
        route.instruction === (useScale ? 'V_MFMA_SCALE_F32_16X16X128_F8F6F4' : 'V_MFMA_F32_16X16X128_F8F6F4')
      const ptx =
        nvidia &&
        route.refs.includes('nv-ptx') &&
        route.instruction.includes(useScale ? 'kind::mxf8f6f4' : 'kind::f8f6f4')
      if (!cdna && !ptx) continue
      for (const a of low)
        for (const b of low) {
          const sa = useScale ? mxf(a) : undefined,
            sb = useScale ? mxf(b) : undefined
          const left = direct(sa ?? a),
            right = direct(sb ?? b)
          if (
            !left ||
            !right ||
            pairs.some((p) => p.left === a && p.right === b && p.leftScheme === sa && p.rightScheme === sb)
          )
            continue
          const layout =
            ptx && route.instruction.startsWith('mma.')
              ? 'warp · 16×8×32，A 行主序、B 列主序，4 位和 6 位操作数按 PTX 规则填充到 8 位'
              : route.layout
          add({ ...route, layout, refs: [...route.refs, ...left.refs] }, a, b, sa, sb, right)
        }
    }
  // Ascend C Mmad table 5 and MmadMx table 3 list these routes in ONE direction.
  // They remain available only under the roadmap, separate from existing hardware.
  if (d.id === 'ascend-960dt')
    for (const s of d.support) {
      if (instruction && s.instruction !== instruction) continue
      if (s.operation === '混合输入矩阵乘加' && s.refs.includes('v-asc-c-mmad')) {
        if (s.input === 'INT8 × INT4') add(s, 'int8', 'int4')
        else if (s.input?.startsWith('FP16 或 BF16 × ')) for (const a of ['fp16', 'bf16']) add(s, a, s.format)
      }
      if (s.operation === '混合输入的分块矩阵乘' && s.refs.includes('v-asc-c-mmadmx')) {
        const b = s.format === 'hifloat4' ? 'e1m2' : 'e2m1'
        for (const a of ['fp16', 'bf16']) add(s, a, b, undefined, s.format)
        add(s, 'e4m3fn', b, 'mxfp8', s.format)
      }
    }
  return pairs
}
