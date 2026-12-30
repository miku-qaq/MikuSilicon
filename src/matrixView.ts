import type { Device, Support } from './model'
import { hygonTargetFor } from './data/hygonMmac'

export const viewNames = { native: '原生矩阵乘', hardware: '全部硬件', all: '全部路径' }
export type MatrixMode = keyof typeof viewNames
export function matrixMode(value: string): MatrixMode {
  return value === 'native' || value === 'hardware' ? value : 'all'
}
export const nativeColumns = [
  'fp16',
  'bf16',
  'e4m3fn',
  'e5m2',
  'hifloat8',
  'mxfp8',
  'e2m1',
  'e1m2',
  'mxfp4',
  'nvfp4',
  'hifloat4',
]
export const proofLabels = {
  instruction: '指令文档',
  interface: '硬件接口',
  compiler: '编译实现',
  specification: '硬件规格',
  design: '设计指标',
  system: '整机旁证',
  clue: '线索待核',
}
export type Proof = keyof typeof proofLabels
export const findings = {
  dot: '点积',
  scaled: '仅缩放',
  design: '设计指标',
  system: '整机合列',
  conflict: '证据冲突',
}
export type ViewSupport = Support & { finding?: keyof typeof findings; proof?: Proof }

export function targetOf(d: Device) {
  return d.vendor === '海光' ? hygonTargetFor(d.id) : undefined
}

// Grade a specific claim. An official release can document a design target without proving an instruction.
export function proofFor(d: Device, s: ViewSupport): Proof {
  if (s.proof) return s.proof
  if (s.finding === 'design') return 'design'
  if (s.finding === 'system') return 'system'
  if (s.level === 'unknown' && s.finding !== 'dot') return 'clue'
  if (d.vendor === '海光' && targetOf(d) && s.instruction) return 'compiler'
  if (d.vendor === '华为' && (s.instruction || s.operation === 'L0C → Unified Buffer 回写'))
    return 'interface'
  if (
    s.refs.includes('nv-ptx') ||
    s.refs.includes('nv-ptx-pack') ||
    s.refs.includes('nv-ptx-block') ||
    (d.vendor === 'AMD' && s.instruction?.startsWith('V_'))
  )
    return 'instruction'
  return 'specification'
}

export function viewLabel(s?: ViewSupport) {
  return s?.finding ? findings[s.finding] : undefined
}

export function isDirect(s: Support) {
  return s.level === 'matrix'
}
export function allowsLevel(mode: MatrixMode, level: string) {
  return (
    !level ||
    mode === 'all' ||
    level === 'matrix' ||
    (mode === 'hardware' && ['native', 'convert', 'conditional'].includes(level))
  )
}
function dot(s: Support) {
  return s.level === 'native' && (s.operation?.includes('点积') || s.instruction?.startsWith('dp4a.'))
}

// Exclusions must apply to the operation queried. A vLLM plugin or a rotate-quantization
// kernel cannot rule out the hardware's matrix instructions.
function matrixExclusion(s: Support) {
  if (s.level !== 'no') return false
  return [
    'FP4 矩阵乘',
    'MXHiF4 分块矩阵乘',
    '分块缩放矩阵乘',
    '原生 E2M1 加速',
    '原生 E2M3 加速',
    '原生 E3M2 加速',
    '原生 E4M3FN',
    '原生 FNUZ FP8 加速',
    '原生 OCP FP8 加速',
    '原生 OCP MX 块级缩放计算',
    '原生 PTX 分块矩阵乘加',
    '原生 PTX 分块矩阵缩放因子',
    '原生 PTX 四路点积与矩阵乘加',
    '原生 PTX 矩阵输入',
    '原生 TF32 运算',
    '原生矩阵乘加',
    '无缩放矩阵乘',
    '矩阵乘加输入',
  ].includes(s.operation ?? '')
}
function directConversion(d: Device, s: Support) {
  if (s.level !== 'convert') return false
  if (d.vendor === '华为') return s.operation === 'L0C → Unified Buffer 回写'
  return /^(cvt\.|CVT_SCALE_|v_cvt_|__builtin_hcu_cvt_)/.test(s.instruction ?? '')
}
function hardwareCondition(s: Support) {
  return [
    '混合输入矩阵乘加',
    '混合输入的分块矩阵乘',
    '带缩放矩阵乘的元素输入',
    '矩阵输入的块级缩放',
    '分块矩阵乘的缩放因子',
    '整卡规格',
    '板卡计算规格',
    '芯片计算规格',
    '产品计算规格',
    '论文所列计算规格',
    '矢量计算设计指标',
    '稠密张量计算设计指标',
    '分块张量计算设计指标',
  ].includes(s.operation ?? '')
}

// Keep unencoded family claims out of the E4M3FN/E5M2 and FP4 scheme cells.
// These notes are available beside the chip name, with their own sources.
export function familyNotes(d: Device) {
  if (d.id === 'hygon-s2000')
    return [
      {
        label: 'FP8 / FP4 · 整机',
        value: '仅有整机汇总。每卡显存约 144 GB、带宽约 3.4 TB/s 为均分估算，具体编码未公开。',
        refs: ['v-h-s2-64', 'v-h-s2-96'],
      },
    ]
  if (d.id === 'hygon-s4000')
    return [
      {
        label: 'FP8 / FP6 · 合列',
        value: '单芯片规格合列 FP8 与 FP6。尚不能区分具体编码，亦未确认 MXFP8。',
        refs: ['v-h-s4000-spec'],
      },
    ]
  return []
}
const dotHint = '可直接做向量点积，未据此确认矩阵乘。'
export function projectDevice(d: Device, mode: MatrixMode): Device {
  if (mode === 'all') return d
  const rows: ViewSupport[] = []
  const matrix = mode === 'native'
  const direct = new Set(d.support.filter(isDirect).map((s) => s.format))
  const scaled = d.support.filter(
    (s) => s.operation === '带缩放矩阵乘的元素输入' && s.level === 'conditional',
  )
  for (const s of d.support) {
    if (matrix && (s.format === 'e6m2' || s.format === 'e8m0')) continue
    let entry: ViewSupport | undefined
    if (isDirect(s)) entry = s
    else if (matrixExclusion(s)) {
      const companion = scaled.find((other) => other.format === s.format)
      entry =
        matrix && companion && s.operation === '无缩放矩阵乘'
          ? {
              ...s,
              finding: 'scaled',
              detail: s.detail + ' ' + companion.detail,
              scale: companion.scale,
              input: companion.input,
              acc: companion.acc,
              output: companion.output,
              refs: [...new Set([...s.refs, ...companion.refs])],
            }
          : s
    } else if (
      d.id === 'hygon-s4000' &&
      s.level === 'conditional' &&
      ['稠密张量计算设计指标', '分块张量计算设计指标'].includes(s.operation ?? '')
    ) {
      entry = { ...s, level: matrix ? 'matrix' : 'conditional', finding: 'design' }
    } else if (
      !matrix &&
      (s.level === 'native' || directConversion(d, s) || (s.level === 'conditional' && hardwareCondition(s)))
    )
      entry = s
    else if (matrix && dot(s) && !direct.has(s.format)) {
      entry = {
        ...s,
        level: 'unknown',
        finding: 'dot',
        detail: dotHint + ' ' + s.detail,
        proof: proofFor(d, s),
      }
    } else if (s.level === 'unknown' && !direct.has(s.format) && !/软件|插件|配方/.test(s.operation ?? ''))
      entry = s
    if (entry) rows.push({ ...entry, proof: proofFor(d, entry) })
  }
  if (d.id === 'hygon-s4000' && !direct.has('bf16')) {
    rows.push({
      format: 'bf16',
      level: 'unknown',
      finding: 'system',
      proof: 'system',
      operation: '整机吞吐量',
      detail: 'scaleX96 与 scaleX192 将 FP16 和 BF16 合列。尚无单卡 BF16 矩阵输入的独立证据。',
      refs: ['v-h-s4-topology', 'v-h-s4-96', 'v-h-s4-192'],
    })
  }
  // Compare with the unfiltered negatives before deciding support. Even an operation
  // that is new to the exclusion list can contradict a matching positive.
  const exclusions = d.support.filter((s) => s.level === 'no')
  const disputed = new Set<ViewSupport>()
  const findings: ViewSupport[] = []
  for (const yes of rows.filter(isDirect)) {
    const contrary = exclusions.filter(
      (no) =>
        no.format === yes.format &&
        no.operation === yes.operation &&
        no.instruction === yes.instruction &&
        no.input === yes.input &&
        no.scale === yes.scale &&
        no.layout === yes.layout &&
        no.software === yes.software,
    )
    if (!contrary.length) continue
    disputed.add(yes)
    const claims = [yes, ...contrary]
    for (const no of rows)
      if (
        no.level === 'no' &&
        contrary.some(
          (raw) =>
            no.format === raw.format &&
            no.detail === raw.detail &&
            no.instruction === raw.instruction &&
            no.operation === raw.operation,
        )
      )
        disputed.add(no)
    findings.push({
      ...yes,
      level: 'unknown',
      proof: 'clue',
      finding: 'conflict',
      operation: '同一指令存在相反结论',
      detail: claims.map((s) => s.detail).join(' / '),
      refs: [...new Set(claims.flatMap((s) => s.refs))],
    })
  }
  return { ...d, support: disputed.size ? [...rows.filter((s) => !disputed.has(s)), ...findings] : rows }
}

export function projection(d: Device, mode: MatrixMode, instruction = ''): Device {
  const input = instruction ? { ...d, support: d.support.filter((s) => s.instruction === instruction) } : d
  const view = projectDevice(input, mode)
  if (!instruction) return view
  return { ...view, support: view.support.filter((s) => s.instruction === instruction) }
}
