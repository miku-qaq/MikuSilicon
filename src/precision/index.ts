import type { Fact, Format, Source } from '../model'
import { type Scalar, scalars, schemes } from './specs'

const checked = '2026-12-28'
const te =
  'https://docs.nvidia.com/deeplearning/transformer-engine-releases/release-2.21/features/low_precision_training/'
const citations: [string, string, string, string, string, string, string, string][] = [
  [
    'ieee',
    'IEEE Standard for Floating-Point Arithmetic',
    'IEEE',
    'https://standards.ieee.org/ieee/754/6210/',
    '754-2019',
    'Binary interchange formats',
    'binary16、binary32、binary64 标准归属，具体边界参照 CUDA 表 44',
    '标准',
  ],
  [
    'cuda',
    'CUDA Programming Guide · Floating-Point Computation',
    'NVIDIA',
    'https://docs.nvidia.com/cuda/archive/13.2.2/cuda-programming-guide/05-appendices/mathematical-functions.html',
    '13.2.2',
    '§5.5.1、表 44',
    'IEEE 编码、BF16 与精度边界、非正规数',
    '开发者文档',
  ],
  [
    'mixed',
    'Mixed Precision Training',
    'Micikevicius 等',
    'https://arxiv.org/abs/1710.03740',
    '2017-10',
    '§3',
    '损失缩放与主权重',
    '论文',
  ],
  [
    'tf',
    'Improving Computer Vision with NVIDIA A100 GPUs',
    'NVIDIA',
    'https://developer.nvidia.com/blog/improving-computer-vision-with-nvidia-a100-gpus/',
    '2020-06-16',
    'TensorFloat-32',
    'Ampere 的 8 位指数、10 位尾数模型',
    '厂商技术说明',
  ],
  [
    'ptx',
    'Parallel Thread Execution ISA',
    'NVIDIA',
    'https://docs.nvidia.com/cuda/pdf/ptx_isa_8.5.pdf#page=50',
    '8.5',
    'Alternate floating-point data formats',
    'TF32 的存储与实现边界',
    '指令集',
  ],
  [
    'brain',
    'BFloat16 · The secret to high performance on Cloud TPUs',
    'Google Cloud',
    'https://cloud.google.com/blog/products/ai-machine-learning/bfloat16-the-secret-to-high-performance-on-cloud-tpus',
    '2019',
    'Brain Floating Point Format',
    'BF16 设计与 TPU 应用',
    '厂商技术说明',
  ],
  [
    'bf',
    'Improve your model’s performance with bfloat16',
    'Google Cloud',
    'https://docs.cloud.google.com/tpu/docs/bfloat16',
    '英文版 2026-12-17',
    'Format conversion',
    'Cloud TPU 的转换与累加策略',
    '开发者文档',
  ],
  [
    'fp8',
    'FP8 Formats for Deep Learning',
    'Micikevicius 等',
    'https://arxiv.org/abs/2209.05433',
    '2022-09',
    '§3',
    'E4M3 与 E5M2 编码和训练分工',
    '论文',
  ],
  [
    'onnx',
    'Float stored in 8 bits',
    'ONNX',
    'https://onnx.ai/onnx/technical/float8.html',
    '1.25.0',
    'E4M3FN and E5M2、E4M3FNUZ and E5M2FNUZ',
    '偏置差异、零、NaN 及命名',
    '规范',
  ],
  [
    'graph',
    '8-bit Numerical Formats for Deep Neural Networks',
    'Graphcore 等',
    'https://arxiv.org/abs/2206.02915',
    '2022-06',
    'FP8 formats',
    '重新利用负零位型的研究背景，具体位型参照 ONNX',
    '论文',
  ],
  [
    'mx',
    'OCP Microscaling Formats (MX) Specification',
    'Open Compute Project',
    'https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf',
    'v1.0 · 2023-09',
    '§5.1–5.4，§6.1–6.3，表 1–7',
    'MX 各编码、E8M0、溢出处理、选取缩放因子的参考算法',
    '规范',
  ],
  [
    'te8',
    'Transformer Engine · MXFP8',
    'NVIDIA',
    te + 'mxfp8/mxfp8.html',
    '2.21.0',
    'Scaling Factor Computation',
    'E4M3 的块级缩放因子向上取整到 2 的幂',
    '开发者文档',
  ],
  [
    'nv',
    'Transformer Engine · NVFP4',
    'NVIDIA',
    te + 'nvfp4/nvfp4.html',
    '2.21.0',
    'Scaling Factor Computation、Data Layout',
    '双层缩放、训练策略及布局对齐',
    '开发者文档',
  ],
  [
    'nvintro',
    'Introducing NVFP4 for Efficient and Accurate Low-Precision Inference',
    'NVIDIA',
    'https://developer.nvidia.com/blog/?p=102000',
    '2025-06-24',
    '图 4–5',
    'Blackwell 与 NVFP4 的推理表示及开销',
    '厂商技术说明',
  ],
  [
    'nemo',
    'NeMo AutoModel · NVFP4',
    'NVIDIA',
    'https://docs.nvidia.com/nemo/automodel/latest/nemo-automodel/nemo_automodel/components/quantization/nvfp4',
    '在线版 · ' + checked,
    'quantize_nvfp4、quantize_nvfp4_modelopt',
    'ModelOpt 的张量级缩放因子与逐行缩放因子的差别',
    '开发者文档',
  ],
  [
    'hi8',
    'Ascend HiFloat8 Format for Deep Learning',
    '华为 · Luo 等',
    'https://arxiv.org/pdf/2409.16626v2',
    'v2 · 2024-09-26',
    '§2–3，表 1–4',
    '变长字段、特殊值、TA 与混合舍入',
    '白皮书',
  ],
  [
    'hi4',
    'HiFloat4 Format for Language Model Inference',
    '华为 · Luo 等',
    'https://arxiv.org/pdf/2602.11287v2',
    'v2 · 2026-02-13',
    '§II，表 I–II，算法 1',
    'HiFloat4 的 S1P2、三级缩放因子和 BF16 转换',
    '论文',
  ],
  [
    'cann',
    'Ascend C · Built-in Data Types',
    '华为',
    'https://www.hiascend.com/doc_center/source/en/CANNCommunityEdition/900/API/ascendcopapi/atlas_ascendc_10_0019.html',
    'CANN Community 9.0.0',
    '表 3–5',
    'E1M2、E2M1 打包和 HiFloat8 前缀。E8M0 以 OCP 为准',
    '开发者文档',
  ],
  [
    'int',
    'QuantizeLinear',
    'ONNX',
    'https://onnx.ai/onnx/operators/onnx__QuantizeLinear.html',
    '1.25.0',
    'QuantizeLinear-25',
    '有符号整数舍入、饱和范围、零点',
    '算子规范',
  ],
  [
    'pack4',
    '4 bit integer types',
    'ONNX',
    'https://onnx.ai/onnx/technical/int4.html',
    '1.25.0',
    'Packing and unpacking',
    'INT4 存储',
    '规范',
  ],
  [
    'pack2',
    '2 bit integer types',
    'ONNX',
    'https://onnx.ai/onnx/technical/int2.html',
    '1.25.0',
    'Packing and unpacking',
    'INT2 存储',
    '规范',
  ],
]
export const sources: Source[] = citations.map(([id, title, org, url, version, section, scope, kind]) => ({
  id: 'fmt-' + id,
  title,
  org,
  url,
  version,
  section,
  scope,
  kind,
  checked: id === 'brain' || id === 'bf' ? '2026-12-29' : checked,
}))
const row = (label: string, value: string): Fact => ({ label, value })
const two = (x: number) => (x >= 0.001 && x <= 1e8 ? String(x) : '2^' + Math.log2(x))
function boundaries(s: Scalar): Fact[] {
  const max =
    s.max >= 1e8
      ? '(2 − 2^−' + s.fraction + ') × 2^' + (2 ** s.exponent - 2 - s.bias) + ' ≈ ' + s.max.toExponential(9)
      : String(s.max)
  return [row('最大有限值', max), row('最小正规正数', two(s.normal)), row('最小非正规正数', two(s.tiny))]
}
type SpecText = {
  family: string
  aliases: string[]
  summary: string
  origin: string
  refs: string[]
  encoding: Fact[]
  properties: Fact[]
  scaling: Fact[]
  applications: Fact[]
}
type Content = Pick<SpecText, 'summary' | 'origin' | 'aliases' | 'refs'> & { use: string }
const ieee = 'IEEE 754-2019 二进制交换格式。本条按标准版本记年。'
const pair = 'Micikevicius 等于 2022 年提交 FP8 论文。OCP MX v1.0 表 2 收录两种 FP8。'
const uz = 'Graphcore 等于 2022 年研究了复用负零位型的编码。此处按 ONNX 1.25.0 的 FNUZ 定义。'
const mx = 'Open Compute Project 于 2023 年 9 月发布 MX v1.0。'
const h4 = '华为 Luo 等于 2026 年 2 月公开 HiFloat4 论文。此处采用 v2 的格式与换算。'
const data: Record<string, Content> = {
  fp64: {
    aliases: ['binary64', 'double', '双精度'],
    summary: '52 位尾数加隐含位，能精确保存到 2⁵³ 为止的连续整数。适合对消误差敏感的数值验证。',
    origin: ieee,
    refs: ['ieee', 'cuda'],
    use: 'CUDA double 适合高精度累加和科学计算。比较峰值时，需分开通用 FP64 与矩阵 FP64。',
  },
  fp32: {
    aliases: ['binary32', 'float', '单精度'],
    summary: '用 8 位指数和 23 位尾数存储单精度数。低精度矩阵运算常保留 FP32 累加器，降低长归约的累计误差。',
    origin: ieee,
    refs: ['ieee', 'cuda', 'mixed'],
    use: '可保存主权重、优化器状态或归约结果。仅凭张量类型无法判断乘法是否走 TF32 路径。',
  },
  fp16: {
    aliases: ['binary16', 'half', '半精度'],
    summary: '16 位浮点，在 1 附近比 BF16 多 3 位尾数。较窄的指数范围容易让小梯度归零。',
    origin: ieee,
    refs: ['ieee', 'cuda', 'mixed'],
    use: '混合精度训练可用损失缩放放大反向梯度，在更新 FP32 主权重前进行反缩放。',
  },
  bf16: {
    aliases: ['bfloat16', 'Brain Floating Point'],
    summary: '与 FP32 使用相同的 8 位指数，尾数缩减到 7 位。1 附近相邻正数的间隔为 1/128。',
    origin: 'Google Cloud 于 2019 年介绍了 TPU 使用的 Brain Floating Point 格式。',
    refs: ['cuda', 'brain', 'bf'],
    use: 'Cloud TPU 矩阵乘法可用 BF16 输入、FP32 累加。其转换会将非正规数清零，本实验保留这些可编码位型。',
  },
  tf32: {
    aliases: ['TensorFloat-32', 'TensorFloat32'],
    summary: 'NVIDIA 矩阵运算使用的低尾数精度类型。FP32 张量可以继续按每元素 4 字节存储，乘法时精度降低。',
    origin: 'NVIDIA 于 2020 年随 Ampere A100 介绍 TF32。',
    refs: ['tf', 'ptx', 'cuda'],
    use: '矩阵内核的实际转换、非正规数和舍入行为取决于实现。此处只模拟 1+8+10 的数值精度，不给出寄存器的物理位序。',
  },
  e4m3fn: {
    aliases: ['E4M3', 'OCP E4M3', 'FP8 E4M3', 'FLOAT8E4M3FN'],
    summary:
      'OCP E4M3 与 ONNX E4M3FN 对应同一元素编码。保留 ±0 和 NaN，借用部分全 1 指数位型把上界扩到 448。',
    origin: pair,
    refs: ['mx', 'onnx', 'fp8'],
    use: '常用于权重与激活。也可用于存储 NVFP4 的块级缩放因子。名称只写 E4M3 时，需核对偏置和特殊位型。',
  },
  e5m2: {
    aliases: ['FP8 E5M2', 'FLOAT8E5M2'],
    summary: '5 位指数沿用 FP16 的偏置，尾数只保留 2 位。最大有限值 57344，适合幅度跨度较大的张量。',
    origin: pair,
    refs: ['mx', 'onnx', 'fp8'],
    use: 'FP8 训练中常用于梯度。MXFP8 也可选用 E5M2，但具体矩阵指令和库必须另查。',
  },
  e4m3fnuz: {
    aliases: ['FLOAT8E4M3FNUZ', 'FP8 FNUZ E4M3'],
    summary: '将负零位型改为唯一的 NaN，偏置提高到 8。与 E4M3FN 的最小正数、最大有限值及特殊位型均不同。',
    origin: uz,
    refs: ['onnx', 'graph'],
    use: '跨设备交换时需按数值重编码。例如同一字节 0x38 在 FN 中为 1，在 FNUZ 中为 0.5。',
  },
  e5m2fnuz: {
    aliases: ['FLOAT8E5M2FNUZ', 'FP8 FNUZ E5M2'],
    summary: '5 位指数和 2 位尾数，只有一个零。全 1 指数也表示有限数，最大有限值与 E5M2 相同，最小正数更小。',
    origin: uz,
    refs: ['onnx', 'graph'],
    use: '相同动态上界无法保证二进制兼容。0x7C 在 E5M2 中为正无穷，在本格式中为 32768。',
  },
  e2m3: {
    aliases: ['FP6 E2M3'],
    summary: '6 位元素，保留 3 位尾数。牺牲动态范围，换取 1 附近比 E3M2 更密的取值。',
    origin: mx,
    refs: ['mx'],
    use: 'MXFP6 的一种可选载荷。若块内极值跨度过大，较小的项可能低于最小非零值的一半。',
  },
  e3m2: {
    aliases: ['FP6 E3M2'],
    summary: '用 3 位指数容纳最高 28 的幅值。比 E2M3 少一位尾数，块内动态范围更宽。',
    origin: mx,
    refs: ['mx'],
    use: 'MXFP6 可选载荷。理论上四个元素占三字节，实际打包与访存对齐由实现决定。',
  },
  e2m1: {
    aliases: ['FP4 E2M1', 'FLOAT4E2M1', '普通 FP4'],
    summary:
      '4 位元素恰有八种绝对值，分别为 0、0.5、1、1.5、2、3、4、6。MXFP4 和 NVFP4 共用它，块大小和缩放因子的格式不同。',
    origin: mx,
    refs: ['mx', 'nv'],
    use: '在量化中先除以缩放因子，再就近取值。支持某种带缩放因子的矩阵指令，无法单独证明任意 E2M1 矩阵运算可用。',
  },
}
function classic(s: Scalar, c: Content): SpecText {
  const { aliases, summary, origin, refs, use } = c
  const family = s.width > 8 ? '基础浮点' : 'FP' + s.width
  const special =
    s.shape === 'ieee'
      ? '指数全 1 时，尾数为 0 表示 ±∞，其余表示 NaN。支持 ±0。'
      : s.shape === 'fn'
        ? '除符号外全 1 表示 NaN。无无穷，支持 ±0。'
        : s.shape === 'fnuz'
          ? '0x80 表示 NaN，0x00 表示零。无负零与无穷。'
          : '保留 ±0，无 NaN 和无穷。'
  const rules =
    s.width > 8
      ? '就近舍入，中点取偶。舍入超过有限范围时转为 ±∞。'
      : s.shape === 'fn' || s.id === 'e5m2'
        ? '实验对有限输入采用最近偶数及饱和。OCP 还定义非饱和溢出，E4M3 转为 NaN，E5M2 转为 ±∞。'
        : '就近舍入，中点取偶。实验将越界值钳到同号边界。'
  return {
    family,
    aliases,
    summary,
    origin,
    refs,
    encoding: [
      row('字段宽度', '符号 1 位 · 指数 ' + s.exponent + ' 位 · 尾数 ' + s.fraction + ' 位'),
      row('指数偏置', String(s.bias)),
      row('特殊位型', special),
    ],
    properties: [...boundaries(s), row('1 到下一个数', '2^−' + s.fraction), row('实验舍入', rules)],
    scaling: [
      row(
        '本体开销',
        s.id === 'tf32'
          ? '32 bit。下文的 19 位为逻辑字段，PTX 内部布局由实现定义。'
          : s.width + ' bit / 元素。编码本身不要求额外缩放因子。',
      ),
    ],
    applications: [row('应用与限制', use)],
  }
}
function extra(s: Scalar): SpecText {
  if (s.shape === 'int')
    return {
      family: '整数',
      aliases: ['有符号 ' + s.width + ' 位整数'],
      summary:
        '范围为 −' +
        (s.max + 1) +
        ' 至 ' +
        s.max +
        ' 的有符号整数。在线性量化中，缩放因子控制相邻编码对应的实数间距，零点控制原点。',
      origin: '本条采用 ONNX QuantizeLinear-25。整数编码无统一的首发年份。',
      refs: s.width === 8 ? ['int', 'mx'] : ['int', 'pack' + s.width],
      encoding: [row('编码', s.width + ' 位二进制补码。全 0 表示零，指数、偏置与尾数不适用。')],
      properties: [
        row('可取范围', '−' + (s.max + 1) + ' 至 ' + s.max + '，步长 1。无非正规数、无穷或 NaN。'),
        row('量化', 'q = clamp(roundEven(x / 缩放因子) + 零点)。编码器将缩放因子设为 1，零点设为 0。'),
      ],
      scaling: [
        row(
          '打包',
          s.width === 8
            ? '每元素一字节。MXINT8 还包含隐式缩放因子 2⁻⁶。'
            : 'ONNX 每字节打包 ' + 8 / s.width + ' 个元素，从低位开始，末尾不足补零。',
        ),
      ],
      applications: [row('反量化', '按 (q − 零点) × 缩放因子还原。执行矩阵运算时需核对有无符号及累加位宽。')],
    }
  if (s.shape === 'hif8')
    return {
      family: 'FP8',
      aliases: ['HiF8', 'hifloat8_t'],
      summary: '随指数大小调整尾数宽度。常用区间提供 3 位尾数，远离 1 时逐步减少到 1 位。',
      origin: '华为 Luo 等于 2024 年 9 月公开 HiFloat8 白皮书。',
      refs: ['hi8', 'cann'],
      encoding: [
        row(
          '字段',
          '符号 1 位，前缀 D 占 2–4 位，指数占 0–4 位，尾数占 1–3 位。指数用符号与隐含首位 1 的幅度，无统一偏置。',
        ),
        row(
          '前缀',
          '11 / 10 / 01 / 001 / 0001 对应 4 / 3 / 2 / 1 / 0 位指数。0000 时，后 3 位 M 若非零则幅值为 2^(M−23)。',
        ),
        row('特殊位型', '0x00 为零，0x80 为 NaN，0x6F / 0xEF 分别为正负无穷。'),
      ],
      properties: [
        ...boundaries(s),
        row('舍入', '实验按 TA 就近取值，中点远离零，有限值越界饱和。论文另有混合舍入。'),
      ],
      scaling: [row('存储', '8 bit / 元素。无需额外的块级缩放因子。')],
      applications: [row('应用', '论文评估前反向统一 HiF8 的训练方案。仿真结果与原生硬件吞吐需分开判断。')],
    }
  if (s.shape === 'fixed')
    return {
      family: 'FP4',
      aliases: ['S1P2', 'FP4 E1M2', 'fp4x2_e1m2_t'],
      summary: '与 HiFloat4 的 S1P2 元素在数值上等价。按符号、整数和两位小数解释，可精确表示 0.25 的整数倍。',
      origin: h4,
      refs: ['hi4', 'cann'],
      encoding: [row('字段', '按 S1P2 解读，符号 1 位，整数 1 位，小数 2 位。无指数偏置。')],
      properties: [
        row('取值', '±0 至 ±1.75，步长 0.25。无 NaN 和无穷，定点解释无需划分正规与非正规。'),
        row('实验舍入', '就近取偶并饱和。'),
      ],
      scaling: [row('开销', '每元素 4 bit。独立编码不带块元数据。')],
      applications: [row('应用', 'CANN 提供两个元素打包的表示。HiFloat4 还需三级缩放。')],
    }
  const e8 = s.id === 'e8m0'
  return {
    family: '缩放因子',
    aliases: e8 ? ['UE8M0', 'FP8 E8M0', 'FLOAT8E8M0'] : ['UE6M2', 'HiF4 E6M2'],
    summary: e8
      ? 'OCP MX 的块级缩放因子，取值为 2 的整数次幂。原始字节减 127 得到实际指数，0xFF 单独保留给 NaN。'
      : 'HiFloat4 使用的第一级缩放因子，采用无符号编码。保留 2 位尾数，可在相邻的 2 的幂之间细分幅度。',
    origin: e8 ? mx : h4,
    refs: e8 ? ['mx', 'te8'] : ['hi4'],
    encoding: [
      row('字段', '无符号 · 指数 ' + s.exponent + ' 位 · 尾数 ' + s.fraction + ' 位 · 偏置 ' + s.bias),
      row('特殊值', '0xFF 为 NaN。无零、无穷和非正规数。'),
    ],
    properties: [
      row('最大有限值', e8 ? '2^127' : '49152'),
      row('最小正规正数', two(s.tiny)),
      row('实验舍入', '独立编码取最近可用值，中点取偶，越界钳位。块级缩放因子按所选方案计算。'),
    ],
    scaling: [row('开销', '每块的这一层占 8 bit。')],
    applications: [
      row(
        '应用',
        e8
          ? 'MX v1.0 的参考算法与 Transformer Engine 计算 MXFP8 缩放因子的取整方向不同。'
          : '在 HiFloat4 中，E6M2 与两级微指数共同决定有效缩放因子。',
      ),
    ],
  }
}
const blockText: Record<string, [string, string, string, string, string[], string]> = {
  mxfp8: [
    'FP8',
    '每 32 个 E4M3 或 E5M2 元素共享一个 E8M0 缩放因子。各块可根据自己的最大绝对值独立缩放。',
    'E4M3FN 或 E5M2',
    'Transformer Engine 2.21 的 E4M3 路径向上取整 log₂(amax / 448)，与 OCP 参考算法可得不同结果。',
    ['mx', 'te8'],
    'FP8 训练应分别检查每个矩阵操作数的编码、缩放方向和布局。',
  ],
  mxfp6: [
    'FP6',
    '每 32 个 6 位元素共享一个 E8M0 缩放因子，其值为 2 的整数次幂。元素可选更密的 E2M3 或动态范围更大的 E3M2。',
    'E3M2 或 E2M3',
    '6 bit 的紧密打包与按字节存放有不同成本。',
    ['mx'],
    '元素用哪种编码需要单独说明，精度名称无法替代指令约束。',
  ],
  mxfp4: [
    'FP4',
    '每 32 个 E2M1 元素共享一个 8 位 E8M0 缩放因子。同一块中的离群值可能增大其余元素的量化步长。',
    'E2M1',
    '当块内最大绝对值为 7 时，OCP 参考算法给出的缩放因子为 1，最大幅值被限制为 6。',
    ['mx'],
    '用于低位宽矩阵或权重存储。与 NVFP4 比较时应固定张量，分别记录块长与缩放因子类型。',
  ],
  mxint8: [
    '整数',
    '每 32 个 8 位补码共享一个 E8M0 缩放因子。还原时还要乘以隐式定点缩放因子 2⁻⁶。',
    '有符号补码 × 2⁻⁶',
    '实验采用对称范围，舍入后夹到 ±127，保留 −128 不用。最大元素值为 127/64。',
    ['mx'],
    '规范允许不使用 −2 这个端点。整数载荷没有无穷和 NaN。',
  ],
  nvfp4: [
    'FP4',
    'NVFP4 使用两级缩放因子。每 16 个 E2M1 元素共享一个 E4M3FN 块级缩放因子，整个张量共享一个 FP32 张量级缩放因子。',
    'E2M1',
    '张量级缩放因子 g = amax(张量) / (6 × 448)，块级缩放因子 s = E4M3FN(amax(块) / (6g))，还原值为 q × s × g。',
    ['nv', 'nemo', 'nvintro', 'mx'],
    '实验采用逐行 1×16 块和确定性舍入。Transformer Engine 的训练配方还可涉及二维权重块、随机舍入与 Hadamard 变换。',
  ],
  hifloat4: [
    'FP4',
    '64 个 S1P2 值共享 32 位元数据。第一级刻画整块幅度，另外两级用单比特微指数分别调整每 8 个和每 4 个元素。',
    'S1P2，与 E1M2 数值等价',
    '第一级缩放因子 E6M2 取 BF16 峰值与 BF16(1/7) 的乘积。每 8 个元素的归一化峰值达到 4 时取 a = 1，每 4 个在除以 2ᵃ 后达到 2 时取 b = 1。还原 q × E6M2 × 2^(a+b)。',
    ['hi4', 'cann'],
    '论文算法 1 使用 BF16 输入，可选中点取偶或远离零。实验选取偶，未模拟融合指令。',
  ],
}
function composite(id: string): SpecText {
  const [family, summary, payload, detail, refs, use] = blockText[id]
  const scheme = schemes[id],
    s = scalars[scheme.elements[0]]
  const nv = id === 'nvfp4',
    hi = id === 'hifloat4',
    isMx = !nv && !hi
  const metadata = nv
    ? '每 16 个元素共享一个 8 位 E4M3FN 缩放因子，整个张量另存一个 32 位 FP32 缩放因子。TE 2.21 的行向缩放因子数组按 128 行、4 列对齐。'
    : hi
      ? '每 64 个元素共享一个 8 位 E6M2 缩放因子，另存 8 + 16 个单比特微指数。'
      : '每 32 个元素共享一个 8 位 E8M0 缩放因子，指数偏置 127，无符号。'
  return {
    family,
    summary,
    origin: nv ? 'NVIDIA 于 2025 年 6 月公开介绍 Blackwell 的 NVFP4 表示。' : hi ? h4 : mx,
    aliases: [scheme.name.replace(/([0-9])/, ' $1'), ...(hi ? ['HiF4', 'MXHiF4'] : [])],
    refs,
    encoding: [
      row('元素编码', payload),
      row('共享元数据', metadata),
      row(
        '特殊值',
        hi
          ? 'S1P2 允许 ±0，E6M2 为 NaN 时整块为 NaN。'
          : nv
            ? '元素支持 ±0，没有 NaN 或无穷。缩放因子需单独解码。'
            : 'E8M0 为 NaN 时整块为 NaN，其余特殊值按所选元素编码解释。',
      ),
    ],
    properties: [
      row(
        '幅度范围',
        hi
          ? '计入三级缩放因子后，最大有限幅值为 344064，最小非零幅值为 2⁻⁵⁰。'
          : nv
            ? '给定 g 和 s，最大幅值 6sg，最小非零幅值 0.5sg。'
            : '有限正数的上下界分别为元素的上下界乘以有效缩放因子。',
      ),
      row('转换', '实验使用就近舍入，中点取偶，越界钳到有限边界。'),
    ],
    scaling: [
      ...(isMx
        ? [
            row(
              'OCP 参考算法',
              '块级缩放因子 s = 2^(⌊log₂ amax⌋ − ⌊log₂ 元素最大值⌋)。结果约束到 E8M0。先除以 s 量化，解码再乘 s。',
            ),
          ]
        : []),
      row('缩放细节', detail),
      row(
        '理想存储',
        s.width +
          ' + ' +
          scheme.scaleBits +
          ' / ' +
          scheme.block +
          ' = ' +
          (s.width + scheme.scaleBits / scheme.block) +
          ' bit / 元素' +
          (nv ? '，整张量另加 4 字节' : '') +
          '。未计末块、打包与硬件对齐。',
      ),
    ],
    applications: [row('使用边界', use)],
  }
}
export const formats: Format[] = [...Object.keys(scalars), ...Object.keys(schemes)]
  .map((id) => {
    const scheme = schemes[id],
      element = scheme?.elements[0],
      s = scalars[element ?? id]
    const record = scheme ? composite(id) : data[id] ? classic(s, data[id]) : extra(s)
    return {
      ...record,
      id,
      name: scheme?.name ?? s.name,
      bits: id === 'tf32' ? 32 : s.width,
      element,
      block: scheme?.block,
      scaleBits: scheme?.scaleBits,
      globalBits: scheme?.globalBits,
      refs: record.refs.map((x) => 'fmt-' + x),
      updated: id === 'hifloat4' ? '2026-12-30' : checked,
    }
  })
  .sort(
    (a, b) =>
      ['基础浮点', 'FP8', 'FP6', 'FP4', '整数', '缩放因子'].indexOf(a.family) -
      ['基础浮点', 'FP8', 'FP6', 'FP4', '整数', '缩放因子'].indexOf(b.family),
  )
