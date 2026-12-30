import type { Source, Support } from '../model'
import { cap, fact, src } from './vendors-shared'

export const ascendMatrixChecked = '2026-12-30'
const api = 'https://asc.gitcode.com/api/SIMD-API/'
const basic = api + 'basic_api/cube_compute_ISASI/'
const tensor = api + 'tensor_api/matrix_compute/'
const doc = (id: string, title: string, url: string, section: string, scope: string): Source => ({
  ...src(
    id,
    '华为',
    'Ascend C · ' + title,
    url,
    '在线版 · ' + ascendMatrixChecked,
    section,
    scope,
    'API 文档',
  ),
  checked: ascendMatrixChecked,
})
export const ascendMatrixSources: Source[] = [
  doc(
    'asc-c-types',
    '浮点数据类型汇总',
    'https://asc.gitcode.com/guide/technical_appendix/floating_point_computation/ascendc_data_type_summary.html',
    'HiF4 私有元素、MX 类型、表 16–18',
    '区分 950PR / DT 与 960DT 的 MX 输入和共享缩放信息。只用这里的表确认编码与块大小，具体输出查对应接口。',
  ),
  doc(
    'asc-c-mmad',
    'Mmad',
    basic + 'mmad_compute/Mmad.html',
    '表 5–8 · 左矩阵、右矩阵、偏置与结果',
    '960DT 和 950PR / DT 分表列明普通矩阵乘加。混合输入的左右顺序不能互换推定。',
  ),
  doc(
    'asc-c-mmadmx',
    'MmadMx',
    basic + 'mmad_compute/MmadMx.html',
    '表 3、4 · 输入与输出类型组合、约束说明',
    '960DT 和 950PR / DT 的块缩放矩阵乘加。左右缩放因子的逻辑类型另查 Tensor API。',
  ),
  doc(
    'asc-c-tensor-mmad',
    'Tensor API · mmad',
    tensor + 'mmad_compute/mmad.html',
    '支持的数据类型组合 · 普通模式与 MmadMx 模式',
    '逐侧核对 950PR / DT、960DT 的 ScaleA、ScaleB、C 和偏置。“/”表示该侧无缩放矩阵。',
  ),
  doc(
    'asc-c-hif4-layout',
    'hif4_scale 与半元素',
    tensor + 'cube_store_key_features/c0_element_half.html',
    'hif4_scale 与半元素、约束说明',
    '960DT 的 4 字节共享信息、硬件处理粒度及分形布局。按字节寻址不代表各字节分别是 E8M0 缩放因子。',
  ),
  doc(
    'asc-c-hf32',
    'SetHF32Mode',
    basic + 'mmad_compute_aux_config/SetHF32Mode.html',
    '产品支持情况、表 1 · mode',
    '区分关闭 HF32 后的常规 FP32 矩阵乘与预先舍入到 HF32 的路径。',
  ),
  {
    ...src(
      'asc-150-board',
      '华为',
      'Atlas 150 加速卡 · 型号专页',
      'https://www.hiascend.com/cn/hardware/accelerator-card/150',
      ascendMatrixChecked + ' 在线版',
      '产品介绍、AI 算力、内存规格、接口与功耗',
      '确认 84 GB 标卡采用 Ascend 950PR。此页列 MXFP8 和 HiF8，未列 MXFP6，理论算力未按执行单元拆分。',
    ),
    checked: ascendMatrixChecked,
  },
]

const types = 'asc-c-types'
const layout = 'asc-c-hif4-layout'
const plain = ['asc-c-mmad', 'asc-c-tensor-mmad']
const mx = ['asc-c-mmadmx', 'asc-c-tensor-mmad', types]
const e8 = '左右两侧各沿 K 每 32 个元素共享一个 E8M0 缩放因子'
const hiScale = '沿 K 每 64 个元素共享一个 32 位 hif4_scale，按 64、8、4 个元素分层取值'
const sourceEdition = 'Ascend C 在线版 · ' + ascendMatrixChecked
const fp8 = 'E4M3FN 或 E5M2，同型和交叉组合均可'

function scaledPair(format: 'mxfp4' | 'mxfp8', limit: string, sources: string[]) {
  const eight = format === 'mxfp8'
  return cap(format, 'matrix', limit + '左右矩阵分别提供缩放因子，基础接口的结果矩阵为 float。', sources, {
    software: sourceEdition,
    operation: '分块缩放矩阵乘',
    instruction: 'MmadMx',
    input: eight ? fp8 : '标准 MXFP4 使用 E2M1。该接口还允许 E1M2 配合 E8M0，两侧可同型或交叉组合。',
    scale: e8,
    layout: 'K 为 64 的倍数。ScaleA 为 Zz，ScaleB 为 Nn。A / B 起址按 ' + (eight ? 1024 : 512) + ' B 对齐。',
    output: 'FP32',
  })
}

// In CANN 9.1.0 beta2 these operations were documented as scaled Mmad.
export const mx950Sources = [...mx, 'mmad', 'da3']
export const mx950 = (format: 'mxfp4' | 'mxfp8'): Support => ({
  ...scaledPair(
    format,
    '950PR / DT 的 MmadMx 表 4。旧版 CANN 9.1.0 beta2 将该路径列为带缩放的 Mmad。',
    mx950Sources,
  ),
  acc: 'FP32',
})

// CANN also accepts E1M2 with E8M0. Keep that block separate from MXFP4 and MXHiF4.
export const excludedHiF4 = cap(
  'hifloat4',
  'no',
  '仅限 950PR / DT 的 MmadMx。该接口允许 E1M2 配合 E8M0。MXHiF4 所需的 hif4_scale 仅在 960DT 组合表中列出。',
  [...mx, layout],
  {
    instruction: 'MmadMx',
    software: sourceEdition,
    operation: 'MXHiF4 分块矩阵乘',
    input: 'MXHiF4 × MXHiF4',
  },
)

// The Atlas 150 mapping is independent of the chip whitepaper's aggregate peak numbers.
// Both targets have the following ordinary and MX paths in their own API tables.
function standardPaths(target: 'Atlas 150' | '960DT'): Support[] {
  const board = target === 'Atlas 150'
  const link = board ? ['asc-150-board'] : ['hc26']
  const limit = board
    ? 'Atlas 150 搭载 950PR。按芯片接口列示，未做整卡实测。'
    : '960DT 路线图产品，仅按接口文档列示。'
  const standard = [...plain, ...link]
  const scaled = [...mx, ...link]
  const software = sourceEdition
  const pairs = [
    ['fp16', 'FP16 × FP16'],
    ['bf16', 'BF16 × BF16'],
    ['fp32', 'FP32 × FP32'],
    ['int8', 'INT8 × INT8'],
    ['hifloat8', 'HiFloat8 × HiFloat8'],
    ['e4m3fn', fp8],
    ['e5m2', fp8],
  ] as const
  return [
    ...pairs.map(([format, input]) => {
      const fp32 = format === 'fp32'
      return cap(
        format,
        'matrix',
        limit + (fp32 ? '关闭 HF32 舍入后执行常规 FP32 乘法。' : '普通 Mmad 路径，无块级缩放。'),
        fp32 ? [...standard, 'asc-c-hf32'] : standard,
        {
          software,
          operation: '矩阵乘加',
          instruction: fp32 ? 'SetHF32Mode(HF32Mode::DISABLE) → Mmad' : 'Mmad',
          input,
          output: format === 'int8' ? 'INT32' : 'FP32',
        },
      )
    }),
    scaledPair('mxfp8', limit, scaled),
    scaledPair('mxfp4', limit, scaled),
    cap('e8m0', 'conditional', limit + 'E8M0 在 MXFP4 和 MXFP8 路径中用作缩放因子。', scaled, {
      software,
      operation: '分块矩阵乘的缩放因子',
      instruction: 'MmadMx',
      input: 'ScaleA、ScaleB 均为 fp8_e8m0_t',
      scale: e8,
    }),
    ...['e1m2', 'e2m1'].flatMap((format) => [
      cap(
        format,
        'conditional',
        limit + 'E1M2 和 E2M1 可同型或交叉相乘。E2M1 搭配每 32 个元素共享的 E8M0 对应标准 MXFP4。',
        scaled,
        {
          software,
          operation: '带缩放矩阵乘的元素输入',
          instruction: 'MmadMx',
          input: 'fp4x2_' + format + '_t 与 E1M2 或 E2M1 配对',
          scale: e8,
          output: 'FP32',
        },
      ),
      cap(
        format,
        'no',
        limit + '仅排除普通 Mmad 的无缩放 FP4 矩阵乘。带缩放的 MmadMx 另列。',
        [...standard, 'asc-c-mmadmx'],
        { software, operation: '无缩放矩阵乘', instruction: 'Mmad', input: format.toUpperCase() },
      ),
    ]),
  ]
}

export const atlas150Paths: Support[] = [
  ...standardPaths('Atlas 150'),
  { ...excludedHiF4, refs: [...excludedHiF4.refs, 'v-asc-150-board'] },
]

// List both operands explicitly for mixed paths. The table never grants the reverse direction.
const plan = '960DT 路线图产品，按 Ascend C 文档列示，未经实机验证。'
const mix960 = [
  ['int4', 'INT8 × INT4', 'INT32'],
  ['int4', 'FP16 或 BF16 × INT4', 'FP32'],
  ['int8', 'FP16 或 BF16 × INT8', 'FP32'],
  ['e4m3fn', 'FP16 或 BF16 × E4M3FN', 'FP32'],
] as const
export const paths960DT: Support[] = [
  ...standardPaths('960DT'),
  ...mix960.map(([format, input, output]) =>
    cap(
      format,
      'conditional',
      plan + '按 Mmad 表 5 的左右顺序输入。' + (format === 'int4' ? '仅右侧为 INT4，未列 INT4 × INT4。' : ''),
      [...plain, 'hc26'],
      { software: sourceEdition, operation: '混合输入矩阵乘加', instruction: 'Mmad', input, output },
    ),
  ),
  cap(
    'hifloat4',
    'matrix',
    plan + 'MmadMx 表 3 的两个输入均为 hifloat4x2_t。Tensor API 分别指定左右两侧的 hif4_scale。',
    [...mx, layout, 'hc26'],
    {
      software: sourceEdition,
      operation: 'MXHiF4 分块矩阵乘',
      instruction: 'MmadMx',
      input: 'MXHiF4 × MXHiF4',
      scale: '左右两侧分别' + hiScale,
      layout:
        'MmadMx 要求 K 为 64 的倍数。ScaleA 为 Zz，ScaleB 为 Nn。4 字节共享信息可分为两个半元素，ScaleK = ⌈K / 64⌉。',
      output: 'FP32',
    },
  ),
  cap(
    'e6m2',
    'conditional',
    plan + 'E6M2 是 hif4_scale 内的 8 位字段，与两级微指数一起确定元素的实际缩放因子。',
    [...mx, layout, 'hc26'],
    {
      software: sourceEdition,
      operation: '分块矩阵乘的缩放因子',
      instruction: 'MmadMx',
      input: 'hif4_scale 中的 E6M2',
      scale: hiScale,
    },
  ),
  ...(['hifloat4', 'mxfp4'] as const).map((format) => {
    const hi = format === 'hifloat4'
    const right = hi ? 'MXHiF4' : 'MXFP4（E2M1）'
    return cap(
      format,
      'conditional',
      plan + '右矩阵带缩放。左矩阵为 FP16、BF16 时不带缩放，为 MXFP8 时限 E4M3FN 元素。',
      [...mx, ...(hi ? [layout] : []), 'hc26'],
      {
        software: sourceEdition,
        operation: '混合输入的分块矩阵乘',
        instruction: 'MmadMx',
        input: 'FP16、BF16 或 MXFP8（E4M3FN）× ' + right,
        scale:
          '左侧仅 MXFP8 沿 K 每 32 个元素共享一个 E8M0。右侧' +
          (hi ? hiScale : '沿 K 每 32 个元素共享一个 E8M0'),
        output: 'FP32',
      },
    )
  }),
]

export const compute960DT = [
  fact(
    '文档范围',
    'Ascend C 分别列出 960DT 的普通 Mmad 和带缩放的 MmadMx。结果按基础接口的 C 矩阵类型记录，内部累加位宽未单独推定。就绪时间仍按路线图。',
    ...plain,
    'asc-c-mmadmx',
    'hc26',
  ),
  fact(
    '混合整数输入',
    'INT8 × INT4 只登记无偏置时的 INT32 输出。基础接口表 6 将偏置列为 INT32，Tensor API 的通用说明只对 INT8 × INT8 明确了整数偏置，使用偏置前需核对具体接口。',
    ...plain,
  ),
  fact(
    'MXHiF4 共享信息',
    '每 64 个元素共享 32 位信息。一个 8 位 E6M2 覆盖整块，8 个一位微指数各覆盖 8 个元素，16 个一位微指数各覆盖 4 个元素。块内各元素的实际缩放因子可以不同。',
    types,
    layout,
  ),
  fact(
    '缩放因子类型',
    'MmadMx 基础接口的表 3 将缩放矩阵列为 fp8_e8m0_t。Tensor API 按左右两侧分别列出 hif4_scale。硬件按字节处理，一个 hif4_scale 占 4 字节。',
    'asc-c-mmadmx',
    'asc-c-tensor-mmad',
    layout,
  ),
]
