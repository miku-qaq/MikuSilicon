// A product is assigned a CUDA profile only when its CC has a named source.
// PTX instruction availability and a framework recipe are separate questions.
import type { Fact, Support, Device } from '../model'

export const refs = (...ids: string[]) => ids.map((id) => 'nv-' + id)
export const f = (label: string, value: string, ...ids: string[]): Fact => ({
  label,
  value,
  ...(ids.length ? { refs: refs(...ids) } : {}),
})
const limits: Record<string, [number, number, number]> = {
  // Unified L1 pool, SM maximum, opt-in thread block maximum, all KB.
  '7.5': [96, 64, 64],
  '8.0': [192, 164, 163],
  '8.6': [128, 100, 99],
  '8.9': [128, 100, 99],
  '9.0': [256, 228, 227],
  '10.0': [256, 228, 227],
  '10.3': [256, 228, 227],
  '10.7': [336, 328, 327],
  '12.0': [128, 100, 99],
}

// Only invoke for an identified CUDA target. An exclusion concerns one PTX
// operation and comes from its closed set of legal operands, not a vendor SKU list.
function encodingPaths(code: number, hw: string[], block: boolean): Support[] {
  const paths: Support[] = []
  const exclude = (
    format: string,
    reason: string,
    spec: string,
    role: 'element' | 'block' | 'scale' = 'element',
  ) => {
    paths.push({
      format,
      level: 'no',
      operation: {
        element: '原生 PTX 矩阵输入',
        block: '原生 PTX 分块矩阵乘加',
        scale: '原生 PTX 分块矩阵缩放因子',
      }[role],
      detail: reason + ' 仅限原生矩阵指令，软件转码或模拟另计。',
      refs: [...hw, spec, ...(role === 'element' ? [] : refs('ptx-block'))],
    })
  }
  const fp8 =
    code < 89 ? '此目标低于 PTX FP8 矩阵输入要求的 sm_89。' : 'PTX 9.5 的 FP8 矩阵乘数限于 .e4m3 和 .e5m2。'
  for (const [format, bias, original] of [
    ['e4m3fnuz', 8, 7],
    ['e5m2fnuz', 16, 15],
  ] as const)
    exclude(
      format,
      fp8 +
        'FNUZ 的指数偏置为 ' +
        bias +
        '，0x80 表示 NaN。对应的 NVIDIA 编码偏置为 ' +
        original +
        '，0x80 表示负零，无法直接复用位型。',
      'fmt-onnx',
    )
  exclude(
    'hifloat8',
    fp8 + 'HiFloat8 的尾数随指数变化，固定字段的 E4M3、E5M2 无法直接解释其位型。',
    'fmt-hi8',
  )
  const fp4 = block ? 'PTX 9.5 的浮点 4 位矩阵乘数固定为 E2M1。' : '此目标不满足 PTX 的 FP4 矩阵指令要求。'
  exclude('e1m2', fp4 + 'S1P2（E1M2）采用符号和定点幅值，不能按 E2M1 读取。', 'fmt-hi4')
  exclude(
    'hifloat4',
    fp4 + 'HiFloat4 每 64 个 S1P2 元素共享 E6M2，组内还有两级微指数，和 PTX 表 45、69 的分块组合不兼容。',
    'fmt-hi4',
    'block',
  )
  exclude(
    'e6m2',
    block
      ? 'PTX 分块矩阵指令只接受 UE8M0、UE4M3 或特定目标上的 UE5M3，均不能直接读取 HiFloat4 的 E6M2 缩放因子。'
      : '此目标没有 PTX 分块矩阵指令，无法把 E6M2 作为指令内的缩放因子。',
    'fmt-hi4',
    'scale',
  )
  if (block) {
    paths.push(
      {
        format: 'e8m0',
        level: 'convert',
        operation: '缩放因子转换与打包',
        instruction: 'cvt.rp.satfinite.ue8m0x2.f32',
        input: '2 × FP32',
        output: '2 × UE8M0',
        detail:
          '将两个正缩放因子向上舍入到 2 的整数次幂，溢出时饱和到最大有限值。UE8M0 在 MX 矩阵乘加中用作共享缩放因子，不能当作矩阵乘数。',
        software:
          'PTX 8.8 起可用 ' +
          (code === 120 ? 'sm_120f' : 'sm_100f') +
          ' 家族目标。cuBLASLt 的 FP8 分块路径使用 VEC32_UE8M0。',
        refs: [...hw, ...refs('ptx-pack', 'ptx-block', 'blas-block'), 'fmt-mx'],
      },
      {
        format: 'mxint8',
        level: 'convert',
        operation: 'MXINT8 块内元素转换',
        instruction: 'cvt.rn.satfinite.scaled::n2::ue8m0.s2f6x2.f32',
        input: '2 × FP32 和两个相同的 UE8M0 缩放因子',
        output: '2 × S2F6',
        scale: '每 32 个元素共享一个 E8M0，由软件选取并复制给每对元素。',
        detail:
          '每次将两个输入除以缩放因子，按最近偶数舍入并饱和，输出补码定点值 q × 2⁻⁶。需执行 16 次并另存缩放因子才能形成一块。硬件转换不含求块最大值，也不提供原生 MXINT8 分块乘加。',
        software: 'PTX 9.1 引入 S2F6 转换。此处使用 PTX 9.5 的 sm_' + code + 'a 目标。',
        refs: [...hw, ...refs('ptx-pack', 'ptx-block', 'blas-block'), 'fmt-mx'],
      },
    )
  } else {
    exclude(
      'mxint8',
      '此目标没有 PTX 分块矩阵指令。普通 INT8 运算不能直接对 32 个定点元素应用共享的 E8M0 缩放因子。',
      'fmt-mx',
      'block',
    )
    exclude(
      'e8m0',
      '此目标没有 PTX 分块矩阵指令，无法在乘加时直接读取 MX 每 32 个元素共享的 E8M0 缩放因子。',
      'fmt-mx',
      'scale',
    )
  }
  if (code < 70) {
    for (const format of ['int2', 'int4'])
      exclude(format, 'Pascal 没有 Tensor Core，PTX 的整数矩阵乘加至少需要 sm_75。', 'fmt-int')
  } else {
    // The generic sub-byte array has a device implementation and no MMA
    // requirement. Keep the stronger matrix path on targets with S4 MMA.
    for (const bits of code === 70 || code >= 90 ? [2, 4] : [2]) {
      const count = 8 / bits
      paths.push({
        format: 'int' + bits,
        level: 'store',
        operation: '有符号整数紧凑打包',
        software: 'CUTLASS 4.8.1 · C++17 · 选用支持 sm_' + code + ' 的 CUDA 工具链',
        layout: 'cutlass::Array<cutlass::int' + bits + 'b_t, ' + count + '>，每字节 ' + count + ' 个值',
        detail:
          '设备端按位掩码读写紧凑数组。计算前须解包或转成算子支持的类型。此条只证明打包存储能力，不代表 INT' +
          bits +
          ' 矩阵加速。',
        refs: [...hw, ...refs('cut-target', 'cut-integer', 'cut-array')],
      })
    }
  }
  return paths
}

const sr12 =
  'TE 2.22 支持表脚注 4 仍限定前向或关闭 RHT 与随机舍入的训练。SM120/121 自 2.19 有 E2M1 软件随机舍入，不能据此认定原生 cvt.rs。2.21 #3300 加入 RHT，2.22 修复列向 RHT 断言。完整训练需按构建验证。'
const mx12 =
  'TE 2.22 的 PyTorch 检测拒绝 CC 12.x 全布局 MXFP8 配方。独立 cuBLASLt 13.5 块缩放 FP8 可走 TN（A 转置、B 不转置），需 16 字节对齐、VEC32_UE8M0 和 FP32 计算。'
const role = (stage: NonNullable<Fact['recipe']>['stage'], detail: string): Fact => ({
  ...f('NVFP4 · ' + stage, detail, 'te-roles'),
  recipe: { format: 'nvfp4', stage, library: 'Transformer Engine 2.22', scope: 'recipe' },
})
const roles = [
  role('Fprop', 'TE 2.22 默认激活按 16 个值一组，权重按 16×16 分块。可关闭权重二维量化。'),
  role('Dgrad', '输出梯度与权重参与输入梯度计算。梯度沿一维每 16 个值一组，默认仅梯度使用随机舍入。'),
  role(
    'Wgrad',
    '沿列量化输入激活与输出梯度。RHT 要求两者为 BF16，可单独关闭。此处描述配方，未验证端到端收敛。',
  ),
]
function scaled(cc: string, evidence: string[]): Support[] {
  const consumer = cc === '12.0'
  const target = consumer ? 'sm_120a' : cc === '10.0' ? 'sm_100a' : cc === '10.3' ? 'sm_103a' : 'sm_107a'
  const inst = (kind: string, k: number, scale = '') =>
    consumer
      ? 'mma.sync.aligned.m16n8k' +
        k +
        '.row.col.kind::' +
        kind +
        (scale ? '.block_scale.scale_vec::' + scale : '')
      : 'tcgen05.mma.cta_group::1.kind::' +
        kind +
        (scale ? '.block_scale.' + (scale === '4X' ? 'block16' : 'block32') : '')
  const hw = refs(...evidence, 'regs', 'ptx')
  const layout = (k: number) =>
    consumer
      ? 'warp · 16×8×' + k + '，A 行主序、B 列主序'
      : '示例 128×128×' + k + '，A/B 可用 SMEM 描述符，D 写入 TMEM'
  const te =
    cc === '10.7'
      ? '未在 TE 2.22 的产品分组中单列 Rubin，需按版本复核。'
      : consumer
        ? sr12
        : 'TE 2.22 的 NVFP4BlockScaling 支持完整训练配方。'
  const api = consumer
    ? 'CUTLASS 3.9 的 SM120 实例'
    : cc === '10.0'
      ? 'CUTLASS 3.8 的 SM100 实例'
      : cc === '10.3'
        ? 'CUTLASS 的 SM103 内核'
        : '需复核具体库的 SM107 内核'
  const block = { level: 'matrix' as const, operation: '分块缩放矩阵乘加', acc: 'FP32', output: 'FP32' }
  return [
    ...['e2m1', 'e2m3', 'e3m2'].map((format): Support => {
      const name = format.toUpperCase()
      return {
        format,
        level: 'matrix',
        operation: '矩阵乘加（不带块级缩放因子）',
        input: name + ' × ' + name,
        acc: 'FP32 或 FP16',
        output: 'FP32 或 FP16',
        instruction: inst('f8f6f4', 32),
        scale: '无内联块级缩放因子',
        layout:
          layout(32) +
          (consumer
            ? format === 'e2m1'
              ? '，每字节中间 4 位有效'
              : '，每字节低 6 位有效'
            : '，按 PTX §9.7.18.10.4 打包'),
        detail:
          target +
          ' 的 f8f6f4 明列此输入，直接依据无缩放形态判定。只证明指定矩阵操作，不能据此认定标量算术或套用 FP4 宣传峰值。',
        refs: hw,
      }
    }),
    ...['mxfp8', 'mxfp6'].map((format): Support => ({
      ...block,
      format,
      instruction: inst('mxf8f6f4', 32, '1X'),
      input: format === 'mxfp8' ? 'E4M3 或 E5M2' : 'E2M3 或 E3M2',
      scale: '沿 K 每 32 个值共享一个 UE8M0 缩放因子',
      layout: layout(32) + (consumer && format === 'mxfp6' ? '，元素补齐到 8 bit' : ''),
      detail: target + ' 可直接使用两个输入的块级缩放因子。普通逐张量 FP8 内核不能替代这条路径。',
      software:
        api +
        (format === 'mxfp8'
          ? consumer
            ? '。' + mx12
            : cc === '10.7'
              ? '。TE 的 Rubin 支持待核。'
              : '。TE 2.22 支持 MXFP8BlockScaling。'
          : '。训练路径须另核具体算子。'),
      refs: [...hw, ...refs('cut', 'te', ...(consumer && format === 'mxfp8' ? ['lt-tn', 'te-layout'] : []))],
    })),
    {
      ...block,
      format: 'mxfp4',
      instruction: inst('mxf4', 64, '2X'),
      input: 'E2M1 × E2M1',
      layout: layout(64) + '，紧凑双元素打包',
      scale: '沿 K 每 32 个值共享一个 UE8M0 缩放因子',
      software:
        cc === '10.7'
          ? 'cuBLASLt 13.5 的 CC 10.7 FP4 路径提供 CUBLASLT_MATMUL_MATRIX_SCALE_VEC32_UE8M0。'
          : api + '。具体矩阵形状与库的实例化列表须分别核对。',
      detail: target + ' 的 mxf4 路径在 K=64 时使用两组块级缩放因子，其精度和共享粒度均与 NVFP4 不同。',
      refs: [...hw, ...refs('cut', ...(cc === '10.7' ? ['lt-tn'] : []))],
    },
    {
      ...block,
      format: 'nvfp4',
      instruction: inst('mxf4nvf4', 64, '4X'),
      input: 'E2M1 × E2M1',
      layout: layout(64) + '，紧凑双元素打包',
      scale: '沿 K 每 16 个值共享一个非负 E4M3（UE4M3）缩放因子，整张量另有一个 FP32 缩放因子',
      detail:
        target +
        ' 的 mxf4nvf4 在 K=64 时使用四组块级缩放因子，张量级缩放因子由软件处理。算子若输出 BF16，还需写回转换。',
      software: api + '。' + te,
      refs: [
        ...hw,
        ...refs('nvfp', 'te', 'cut', 'te-roles', ...(consumer ? ['te-sr', 'te-rht', 'te-rel'] : [])),
      ],
    },
  ]
}

export function cuda(
  cc: string,
  ...evidence: string[]
): Pick<Device, 'cc' | 'compute' | 'software' | 'support'> {
  const code = Number(cc.replace('.', ''))
  const aid = code < 75 ? 'legacy' : 'cc'
  if (!evidence.length) evidence.push(aid)
  const hw = refs(...evidence, 'ptx', ...(code >= 75 ? ['regs'] : []))
  const compute: Fact[] = [
    f('编译目标', 'sm_' + code + ' 基础目标。架构专属指令另核 a / f 后缀。', ...evidence, 'ptx'),
  ]
  const software: Fact[] = []
  const support: Support[] = []
  if (limits[cc]) {
    const [pool, total, local] = limits[cc]
    compute.push(
      f('寄存器文件', '每 SM 64 K 个 32 位寄存器，单线程上限 255 个。', 'regs'),
      f(
        'L1 与共享内存',
        '每 SM 统一池 ' +
          pool +
          ' KB，共享内存上限 ' +
          total +
          ' KB，单线程块最多 ' +
          local +
          ' KB。超过 48 KB 需动态申请并显式启用。' +
          (cc === '10.7' ? '328 KB 配置需另开超大共享内存模式。' : ''),
        'regs',
        ...evidence,
      ),
    )
  }
  if (code < 75)
    software.push(
      f(
        'CUDA Toolkit',
        '重新编译请保留 CUDA 12.x 或更早的兼容工具链。CUDA 13.0 已移除 Pascal 和 Volta 的离线编译和库支持。',
        'ptg',
      ),
    )
  else
    software.push(
      f(
        'CUDA / PTX',
        '按 CC ' + cc + ' 选择工具链和目标。框架预编译包须含该目标或可用的 PTX，部署前另核驱动版本。',
        ...evidence,
        'ptx',
      ),
    )
  if (code >= 80 && code !== 107)
    software.push(
      f(
        'Transformer Engine 2.22',
        code < 89
          ? '支持 BF16，未开放 FP8 训练配方。'
          : code === 89
            ? '逐张量 FP8 还要求 cuBLASLt 12.1.3.x 或更高版本。'
            : code === 90
              ? '支持逐张量 FP8。FP8 分块配方还要求 CUDA 12.9 或更新版本，和 MXFP8 是两种策略。'
              : code === 120
                ? '逐张量 FP8 可用。' + mx12
                : '支持 MXFP8BlockScaling 及 NVFP4BlockScaling。库默认配方和用户显式选择可能不同。',
        'te',
        ...(code === 120 ? ['te-layout', 'lt-tn'] : []),
      ),
    )
  if (code === 120) software.push(f('NVFP4 · SM120/121', sr12, 'te', 'te-sr', 'te-rht', 'te-rel'))
  if ([100, 103, 120].includes(code)) software.push(...roles)
  if ([100, 120].includes(code))
    software.push(
      f(
        'PyTorch 2.7',
        '提供 CUDA 12.8 的 Blackwell 构建。使用 Triton 或自定义 CUDA 扩展时仍需检查目标架构和数据布局。',
        'torch',
      ),
    )
  if ([100, 103, 120].includes(code))
    software.push(
      f(
        'CUTLASS',
        code === 120
          ? '3.9.0 含 SM120 的分块缩放 GEMM 和稀疏示例。'
          : code === 100
            ? '3.8.0 含 SM100 的 FP4、FP6、FP8 及带块级缩放因子的变体。'
            : '使用明确列出 SM103 的版本和内核，核对数据布局。',
        'cut',
      ),
    )
  software.push(
    f(
      'NCCL',
      '多卡集合通信依赖拓扑。先核查 nvidia-smi topo -p2p p，跨机 GPUDirect RDMA 还需兼容的网卡和驱动。',
      'nccl',
      'nccl2',
    ),
  )
  const native = (format: string, op: string, detail: string) =>
    support.push({ format, level: 'native', operation: '非矩阵算术', instruction: op, detail, refs: hw })
  const matrix = (
    format: string,
    input: string,
    acc: string,
    instruction: string,
    detail: string,
    extra: Partial<Support> = {},
  ) =>
    support.push({
      format,
      level: 'matrix',
      input,
      acc,
      output: acc,
      instruction,
      detail,
      operation: '矩阵乘加',
      refs: hw,
      ...extra,
    })
  const no = (formats: string[], detail: string) =>
    formats.forEach((format) =>
      support.push({ format, level: 'no', operation: '原生矩阵乘加', detail, refs: hw }),
    )
  native('fp32', 'fma.rn.f32', '常规 FP32 乘加。Tensor Core 使用 TF32 作为乘数时会先降低有效精度。')
  if ([80, 90, 100, 107].includes(code))
    matrix(
      'fp64',
      'FP64 × FP64',
      'FP64',
      'mma.sync.aligned.m8n8k4',
      'CUDA 编程指南表 36 确认 FP64 Tensor Core 输入。通用、矩阵与软件仿真峰值须分别读表。',
    )
  native('fp64', 'fma.rn.f64', '常规双精度运算。此条不对双精度矩阵吞吐作推断。')
  if (code >= 70)
    matrix(
      'fp16',
      'FP16 × FP16',
      'FP16 或 FP32',
      'mma.sync.aligned.' + (code === 70 ? 'm8n8k4' : code === 75 ? 'm16n8k8' : 'm16n8k16'),
      '选择 FP16 或 FP32 累加器时须分别核对吞吐。矩阵写回可以另做类型转换。',
    )
  native(
    'fp16',
    'fma.rn.f16x2',
    code < 70
      ? 'Pascal 支持打包半精度运算，执行速率随芯片不同。没有 Tensor Core。'
      : '双元素 SIMD 半精度融合乘加。实际吞吐独立于矩阵运算。',
  )
  if (code === 60)
    support.push({
      format: 'int8',
      level: 'no',
      operation: '原生 PTX 四路点积与矩阵乘加',
      detail:
        'P100 的 sm_60 低于 dp4a 所需的 sm_61 和整数矩阵乘加所需的 sm_75。仅排除这两类指令，软件扩位计算另计。',
      refs: hw,
    })
  if (code === 61 || code === 70)
    native('int8', 'dp4a.s32.s32', '4 对有符号 INT8 元素做点积，累加至 INT32。非 Tensor Core。')
  if (code === 107)
    support.push({
      format: 'int8',
      level: 'native',
      operation: '四路整数点积',
      instruction: 'dp4a.s32.s32',
      input: '4 对有符号 INT8',
      acc: 'INT32',
      output: 'INT32',
      detail:
        'Rubin 的机器指令表列出 IDP4A。此处核实的是整数点积，不能据此认定 Tensor Core 可直接接受 INT8。',
      refs: [...hw, ...refs('sass')],
    })
  if (code >= 75 && code !== 107)
    matrix(
      'int8',
      'S8 / U8',
      'INT32',
      'mma.sync.aligned.m8n8k16',
      '支持整数乘加。量化零点、缩放因子与反量化由算子处理。',
    )
  if ([75, 80, 86, 89].includes(code))
    matrix(
      'int4',
      'S4 / U4',
      'INT32',
      'mma.sync.aligned.m8n8k32',
      '整数矩阵路径。低比特权重解码后执行浮点乘法是另一条路径。',
    )
  if (code >= 80) {
    matrix(
      'tf32',
      'TF32 × TF32',
      'FP32',
      'mma.sync.aligned.m16n8k8',
      'FP32 输入需先转为 TF32 操作数。框架可禁止使用 TF32。',
    )
    matrix(
      'bf16',
      'BF16 × BF16',
      'FP32',
      'mma.sync.aligned.m16n8k16',
      'BF16 乘数、FP32 累加。框架张量类型与指令输出寄存器的类型可不同。',
    )
    native(
      'bf16',
      'fma.rn.bf16x2',
      '双元素 SIMD、BF16 乘数与结果。该变体从 PTX 7.0 起要求 sm_80 或更高目标。',
    )
  } else no(['tf32', 'bf16'], '对应的 Tensor Core mma 至少需要 sm_80。仅限定原生矩阵乘法，不排除软件模拟。')
  if (code >= 89) {
    for (const format of ['e4m3fn', 'e5m2'])
      matrix(
        format,
        format === 'e4m3fn' ? 'E4M3 × E4M3' : 'E5M2 × E5M2',
        'FP32',
        'mma.sync.aligned.m16n8k32',
        'PTX .' +
          (format === 'e4m3fn' ? 'e4m3 对应有符号零和有限最大值 448' : 'e5m2 可表示无穷') +
          '。不能将该路径外推到 FNUZ 编码。',
        { software: 'PTX ISA 8.4 起的 mma 形式，列示 FP32 累加路径。' },
      )
  } else no(['e4m3fn', 'e5m2'], 'PTX 的 .e4m3 / .e5m2 mma 至少需要 sm_89，当前目标没有这两种原生矩阵入口。')
  const block = [100, 103, 107, 120].includes(code)
  if (block) support.push(...scaled(cc, evidence))
  else
    no(
      ['e2m1', 'e2m3', 'e3m2', 'mxfp8', 'mxfp6', 'mxfp4', 'nvfp4'],
      '此目标没有 PTX 中对应的 f8f6f4 或带块级缩放因子的矩阵指令。软件先反量化再做乘法不计入此项。',
    )
  if (code >= 89) {
    const encodings = ['e4m3', 'e5m2', ...(block ? ['e2m1', 'e2m3', 'e3m2'] : [])]
    for (const encoding of encodings)
      support.push({
        format: encoding === 'e4m3' ? 'e4m3fn' : encoding,
        level: 'convert',
        operation: '数据转换与双元素打包',
        instruction: 'cvt.rn.satfinite.' + encoding + 'x2.f32',
        input: '2 × FP32',
        output: encoding.toUpperCase() + ' × 2',
        detail:
          '最近偶数舍入，超出范围的有限输入饱和至带符号有限边界。此指令仅打包两个元素，未应用张量级或块级缩放因子。',
        software:
          encoding === 'e4m3' || encoding === 'e5m2'
            ? '目标至少为 sm_89。'
            : 'PTX 8.6 引入该变体，编译时还须选用对应的架构专属或家族目标。',
        refs: hw,
      })
  }
  support.push(...encodingPaths(code, hw, block))
  return { cc, compute, software, support }
}
