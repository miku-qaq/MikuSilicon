import type { Device, Arch, Support, Change } from '../model'
import { src, refs, fact, cap, peak, verified } from './vendors-shared'

const vendor = 'Intel',
  family = 'Gaudi'
const pdf = 'https://cdrdv2-public.intel.com/'
const docs = 'https://docs.habana.ai/en/latest/'
const bridge =
  'https://github.com/HabanaAI/gaudi-pytorch-bridge/blob/648445a904451aa3725189d760a91fbeede2a6bf/'
const reviewed = '2026-12-29'
export const intelSources = [
  {
    ...src(
      'g3pcie-ett',
      vendor,
      'Enterprise Tech Tour September 2024 · Intel Gaudi 3',
      pdf + '834416/Gaudi%203%20at%20ETT_9_15_24%20-%20Master%20version%209_15.pdf#page=7',
      '834416 · 2024-09',
      '第 6–8 页 · PCIe CEM、HL-338、四卡系统',
      'HL-338 版本公开记录，128 GB HBM2e 与 600 W TDP',
      '厂商会议报告',
    ),
    checked: reviewed,
  },
  src(
    'g2launch',
    vendor,
    'Habana Gaudi2 Launch Fact Sheet',
    'https://download.intel.com/newsroom/2022/corporate/vision/Habana-Gaudi2-Launch-Fact-Sheet.pdf',
    '2022-05-10',
    'Gaudi2',
    '发布事件与应用场景',
  ),
  src(
    'g2',
    vendor,
    'Intel Gaudi2 AI Accelerators',
    pdf + '839363/Intel-Gaudi2-AI-Accelerators-whitepaper.pdf',
    '2.0 · 2023-10',
    '§ II、Table 2、HL-225H',
    '算术数据类型、累加器、TPC 与 OAM 接口',
    '架构白皮书',
  ),
  src(
    'g3launch',
    vendor,
    'Intel Vision 2024 · Enterprise AI and Gaudi 3',
    'https://www.intel.com/content/www/us/en/newsroom/news/vision-2024-enterprise-ai-gaudi-3-open-systems-strategy.html',
    '2024-04-09',
    'Intel Gaudi 3',
    '产品发布日，交付按平台另计',
  ),
  src(
    'g3',
    vendor,
    'Intel Gaudi 3 AI Accelerator White Paper',
    pdf + '817486/gaudi-3-ai-accelerator-white-paper.pdf',
    '1.0 Rev. 3 · 2025-07',
    'Tables 1、4、5 及 MME、TPC 专节',
    '二、三代对照，芯片峰值与接口方向。PCIe 板卡另见 HL-338。',
    '架构白皮书',
  ),
  src(
    'g3oam',
    vendor,
    'Gaudi 3 HL-325L OAM Mezzanine Card',
    pdf + '817487/gaudi-3-ai-accelerator-hl-325l-oam-mezzanine-card-product-brief.pdf',
    'HL-325L · 2024',
    'Product Brief',
    'OAM 模组容量、互联、功耗',
  ),
  src(
    'g3pcie',
    vendor,
    'Gaudi 3 PCIe Add-In Card',
    pdf + '817488/Gaudi%203%20PCIe%20Product%20Brief_RB_1_V6.pdf',
    'HL-338 · V6',
    'Product Brief、System Topologies、规格表',
    '600 W 加速卡与 1×4、2×4 顶板',
  ),
  src(
    'gaudi',
    vendor,
    'Gaudi Architecture',
    docs + 'Gaudi_Overview/Gaudi_Architecture.html',
    'Gaudi Documentation 1.24.3',
    'Gaudi 3 与 Gaudi 2',
    'MME 和 TPC 分工、片上 RDMA 与内存',
    '开发者文档',
  ),
  src(
    'gaudi-fn',
    vendor,
    'Troubleshooting PyTorch Model',
    docs + 'PyTorch/Reference/Debugging_Guide/Model_Troubleshooting.html',
    'Gaudi Documentation 1.24.3',
    'Using torch.float8_e4m3fn on Gaudi 2',
    'FP8-143 上限、特殊值与框架适配',
    '开发者文档',
  ),
  src(
    'gaudi-inc-fp8',
    vendor,
    'Intel Neural Compressor · FP8 quantization',
    'https://github.com/intel/neural-compressor/blob/4d473034e79ad0607a54552fc84c6fe14f73b8a5/neural_compressor/torch/algorithms/fp8_quant/_core/fp_utils.py',
    '4d473034e79a',
    'EXP_BIAS_SETS、MAX_RANGE、get_fullscale、cast_to_fp8_fcn',
    'Gaudi 2 与 3 在 torch.float8_e4m3fn 下采用不同的幅值上限',
    '官方源码',
  ),
  src(
    'gaudi-fp8-test',
    vendor,
    'Gaudi PyTorch Bridge · FP8 test utilities',
    bridge + 'tests/pytest_working/fp8_utils.py',
    'v1.24.3 · 648445a90445',
    'maxFp8Val',
    'FP8 测试参考值按设备代际区分，未据此认定所有特殊位型一致',
    '官方源码',
  ),
  src(
    'gaudi-int4',
    vendor,
    'Gaudi PyTorch Bridge · ConvertFromInt4',
    bridge + 'hpu_ops/backend/convert_from_int4_gen.cpp',
    'v1.24.3 · 648445a90445',
    'GetUnpackedShape、分组反量化约束及 ConvertFromInt4MetaCommon',
    '打包宽度、分组索引、缩放因子与输出类型',
    '官方源码',
  ),
  src(
    'gaudi-int4-test',
    vendor,
    'Gaudi PyTorch Bridge · HPU INT4 conversion tests',
    bridge + 'tests/pytest_working/any_mode/test_hpu_convert_from_int4.py',
    'v1.24.3 · 648445a90445',
    'convert_from_int4_common、test_convert_from_int4_group_index、test_convert_from_int4_clipping',
    '有符号 INT4 与 UINT4 分开测试，包含 Gaudi 2 的特殊值分支',
    '官方源码',
  ),
  src(
    'gaudi-inc',
    vendor,
    'Run Inference Using FP8',
    docs + 'PyTorch/Inference_on_PyTorch/Quantization/Inference_Using_FP8.html',
    'Gaudi Documentation 1.24.3',
    'Supported Modules、Enabling and Running INC',
    '二、三代 PyTorch 推理量化流程与验证模型',
    '开发者文档',
  ),
]

export const intelArches: Arch[] = [
  {
    vendor,
    id: 'gaudi-2',
    name: 'Gaudi 2',
    date: '2022-05-10',
    summary:
      '将全连接、卷积与批矩阵乘等运算分配给矩阵乘法引擎，其他可编程任务可在 VLIW 向量处理器上执行。两类引擎可重叠工作。',
    change: '本代提供两种 FP8 输入类型。编写 PyTorch 代码时需留意 E4M3 的特殊值差异。',
    units: '2 MME + 24 TPC（第四代）',
    isa: '256 B SIMD，TPC-C 可编程。MME 使用 FP32 累加器。',
    memory: '96 GB HBM2E + 48 MB SRAM',
    link: '片上 24 路 100 Gb/s RoCE v2，PCIe 4.0 ×16。',
    refs: refs('g2launch', 'g2', 'gaudi', 'gaudi-fn'),
  },
  {
    vendor,
    id: 'gaudi-3',
    name: 'Gaudi 3',
    date: '2024-04-09',
    previous: 'gaudi-2',
    summary:
      '两颗计算裸片共享统一的 HBM 地址空间。MME 和 TPC 仍分工执行矩阵与向量计算，板卡引出的网络接口随形态改变。',
    change: '相较二代，MME 从 2 个增至 8 个，TPC 从 24 个增至 64 个，片上 SRAM 容量翻倍。',
    units: '8 MME + 64 TPC（第五代）',
    isa: 'MME 支持 FP8、BF16、FP16、TF32 与 FP32。TPC 为 256 B SIMD。',
    memory: '8 颗 HBM2E 合计 128 GB，96 MB SRAM。',
    link: '芯片集成 24 路 200 Gb/s RDMA。HL-338 通过顶板互联，出机经主机网卡。',
    refs: refs('g3launch', 'g3', 'gaudi', 'g3pcie'),
  },
]

function gaudiCaps(gen: 2 | 3): Support[] {
  const source = gen === 2 ? 'g2' : 'g3'
  return [
    ...['fp32', 'tf32', 'bf16', 'fp16', 'e5m2'].map((f) =>
      cap(f, 'matrix', '白皮书列为 MME 运算类型，累加器统一使用 FP32。具体写回类型视算子而定。', [source], {
        operation: 'GEMM',
        instruction: 'MME',
        input: f.toUpperCase(),
        acc: 'FP32',
      }),
    ),
    ...['fp32', 'bf16', 'fp16', 'e5m2', 'int8'].map((f) =>
      cap(f, 'native', '可编程 TPC 的 SIMD 运算类型，按 256 B 向量宽度组织。', [source], {
        operation: '向量计算',
        instruction: 'TPC',
        software: 'TPC-C',
      }),
    ),
    cap(
      'int4',
      'conditional',
      'HPU 算子可将有符号 INT4 权重反量化。带分组索引时，输入和缩放因子必须是二维张量，输出仅限 BF16。不能据此认定 MME 直接计算 INT4。',
      ['gaudi-int4', 'gaudi-int4-test'],
      {
        operation: '分组权重反量化',
        software: 'Gaudi PyTorch Bridge 1.24.3 · torch.ops.hpu.convert_from_int4',
        input: '打包的有符号 INT4',
        output: 'BF16',
        layout: '沿最后一维，每个 INT32 打包 8 个 INT4',
        scale: '由分组索引选择缩放因子，可提供零点',
      },
    ),
    gen === 2
      ? cap(
          'e4m3fn',
          'no',
          'Gaudi 2 不原生支持 torch.float8_e4m3fn。FP8-143 上限 240，保留无穷编码。运行已有模型时软件自动调整缩放因子，不能假定上限为 448。',
          ['gaudi-fn'],
          { operation: '原生 E4M3FN', software: 'PyTorch · Gaudi 1.24.3' },
        )
      : cap(
          'e4m3fn',
          'conditional',
          'Gaudi 3 的 INC 量化路径使用 torch.float8_e4m3fn，默认指数偏置为 7 时按最大有限值 448 计算缩放因子。软件证据未逐位验证 MME 的所有特殊值。',
          ['g3', 'gaudi-inc', 'gaudi-inc-fp8', 'gaudi-fp8-test'],
          {
            operation: 'FP8 推理量化',
            software: 'Intel Neural Compressor · torch.ops.hpu.cast_to_fp8_v2',
            output: 'torch.float8_e4m3fn',
          },
        ),
    ...(gen === 2
      ? [
          cap(
            'e4m3fnuz',
            'unknown',
            '调试页提到 FNUZ，但同页明确列出无穷与多个 NaN 位型。不能据名称认定与标准 FNUZ 位级相同。',
            ['gaudi-fn'],
          ),
        ]
      : []),
  ]
}
const software = [
  fact(
    'PyTorch · Gaudi 1.24.3',
    'Intel Neural Compressor 先测量模块统计量并计算缩放因子，再进入量化模式。需核对支持的模块清单。',
    'gaudi-inc',
  ),
  fact('低层编程', 'TPC-C 扩展 C99，提供宽向量类型、张量访存与数学内建函数。', 'g2', 'g3'),
]
const research = [
  fact(
    'FP8 推理',
    'INC 文档列出 Llama 3 8B / 70B 与 Mixtral 8×7B 等验证模型，未据此填入单卡性能。',
    'gaudi-inc',
  ),
]
const matrix = (format: string, value: number) =>
  peak(format, value, true, 'g3', '白皮书表 1 / 5 · MME 理论峰值', { acc: 'FP32' })
const vector = (format: string, value: number) =>
  peak(format, value, false, 'g3', '白皮书表 1 / 5 · TPC 向量峰值')
export const intelDevices: Device[] = [
  {
    vendor,
    family,
    id: 'gaudi2',
    name: 'Gaudi 2',
    aliases: ['Habana Gaudi2', 'HL-225H'],
    variant: 'HL-225H · OAM 1.1',
    arch: 'gaudi-2',
    chip: 'Gaudi 2',
    role: '数据中心 AI 加速器',
    uses: ['训练', '推理'],
    status: '已发布',
    date: '2022-05-10',
    summary:
      'Gaudi 2 在同一颗芯片上集成矩阵引擎、向量核心和 24 个 RDMA 接口。FP8-143 具有自己的数值范围，移植 E4M3FN 模型要检查缩放因子。',
    memory: 96,
    memoryType: 'HBM2E',
    bandwidth: 2460,
    power: 600,
    bus: 'PCIe 4.0 ×16',
    link: '24 × 100 Gb/s RoCE v2',
    duplexGBs: 600,
    specs: [fact('散热与功耗', 'OAM 1.1，被动散热，最高 600 W。', 'g2')],
    compute: [fact('计算单元', '2 MME、24 TPC，另有 DMA 和转置引擎。', 'g2')],
    storage: [fact('片上 SRAM', '48 MB，读写分别 6.4 / 6.4 TB/s。', 'g3')],
    network: [
      fact('带宽方向', '片上网络 24 口合计单向 2.4 Tb/s，双向 600 GB/s。主机接口双向 64 GB/s。', 'g2', 'g3'),
    ],
    notes: [
      fact(
        '带宽口径',
        'Gaudi 2 白皮书写 2.45 TB/s。比较列采用后续跨代白皮书表 1 的 2.46 TB/s，二者均为标称值。',
        'g2',
        'g3',
      ),
    ],
    software,
    research,
    peaks: [matrix('bf16', 432), matrix('fp8', 865), vector('bf16', 11)],
    support: gaudiCaps(2),
    refs: refs('g2', 'g3', 'g2launch'),
    evidence: { date: refs('g2launch'), bandwidth: refs('g3') },
  },
  {
    vendor,
    family,
    id: 'gaudi3',
    name: 'Gaudi 3',
    aliases: ['Intel Gaudi3', 'HL-325L'],
    variant: 'HL-325L · OAM 2.0',
    arch: 'gaudi-3',
    chip: 'Gaudi 3',
    role: '数据中心 AI 加速器',
    uses: ['训练', '推理'],
    status: '已发布',
    date: '2024-04-09',
    summary:
      '双计算裸片 OAM 模组，可在 HLB-325 底板组成八卡直连节点。BF16 与 FP8 在白皮书表 5 中对应相同矩阵峰值。',
    memory: 128,
    memoryType: 'HBM2E',
    bandwidth: 3700,
    power: 900,
    bus: 'PCIe 5.0 ×16',
    link: '24 × 200 Gb/s RoCE v2',
    duplexGBs: 1200,
    specs: [fact('散热与功耗', 'HL-325L 模组上限 900 W，系统需核实散热配置。', 'g3oam')],
    compute: [fact('计算单元', '两颗计算裸片合计 8 MME、64 TPC。', 'gaudi')],
    storage: [fact('片上 SRAM', '96 MB，读写分别 12.8 / 6.4 TB/s。', 'g3')],
    network: [
      fact(
        'HLB-325 八卡底板',
        '每卡 21 个接口连其余 7 卡，每对卡使用 3 路。剩余 3 个接口出机。1,200 GB/s 为全卡 24 口双向合计。',
        'g3',
      ),
    ],
    software,
    research,
    peaks: [
      matrix('bf16', 1678),
      matrix('fp8', 1678),
      matrix('fp16', 459),
      matrix('tf32', 459),
      matrix('fp32', 229),
      vector('fp8', 57.3),
      vector('bf16', 28.7),
      vector('fp16', 28.7),
      vector('fp32', 14.3),
    ],
    support: gaudiCaps(3),
    notes: [
      fact(
        '算力冲突',
        '文档综述称 1.8 PFLOP/s，白皮书表 1 与表 5 均列 1,678 TFLOP/s。这里采用区分 MME / TPC 的表值，不用于 HL-338。',
        'g3',
        'gaudi',
      ),
    ],
    refs: refs('g3oam', 'g3', 'g3launch'),
    evidence: { date: refs('g3launch'), power: refs('g3oam') },
  },
  {
    vendor,
    family,
    id: 'gaudi3-pcie',
    updated: reviewed,
    documentedBy: '2024-09',
    evidence: {
      documentedBy: refs('g3pcie-ett'),
      memory: refs('g3pcie', 'g3pcie-ett'),
      power: refs('g3pcie', 'g3pcie-ett'),
    },
    name: 'Gaudi 3',
    aliases: ['Intel Gaudi3', 'HL-338'],
    variant: 'HL-338 · PCIe',
    arch: 'gaudi-3',
    chip: 'Gaudi 3',
    role: '推理与微调加速卡',
    uses: ['推理', '训练'],
    status: '已发布',
    summary:
      '600 W PCIe 双槽卡。顶板把四卡连成一组，两组之间可经主机网卡与 RoCE 交换机连接。板卡时钟和峰值计算条件仍待核实。',
    memory: 128,
    memoryType: 'HBM2E',
    bandwidth: 3700,
    power: 600,
    bus: 'PCIe 5.0 ×16',
    link: 'HLTB-304 顶板 · RoCE v2',
    specs: [fact('制程与散热', '5 nm，全高双槽、10.5 英寸，风冷。', 'g3pcie')],
    compute: [fact('计算单元', '8 MME、64 TPC。', 'g3pcie')],
    storage: [fact('片上 SRAM', '96 MB，规格表列合计 19.2 TB/s。', 'g3pcie')],
    network: [
      fact(
        '顶板与主机',
        '顶板每卡标称 900 GB/s，文档未拆分方向。主机 PCIe 双向 128 GB/s。四卡组共 512 GB HBM2E。',
        'g3pcie',
      ),
    ],
    software,
    research,
    peaks: [],
    support: gaudiCaps(3),
    notes: [
      fact(
        'FP8 披露范围',
        '2024 年 9 月 HL-338 演示资料列出 1,835 TFLOP/s 的 FP8 峰值，未列明编码、稀疏条件或累加方式，暂不纳入同口径比较。',
        'g3pcie-ett',
      ),
    ],
    refs: refs('g3pcie', 'g3', 'g3pcie-ett'),
  },
]
export const intelChanges: Change[] = [
  {
    id: 'gaudi3-pcie',
    date: reviewed,
    before: '缺少板卡时间及 FP8 披露记录',
    after: '2024 年 9 月已有 HL-338 600 W 版的独立资料，另注 FP8 资料值',
    reason: '厂商会议报告区分 HL-325L 与 HL-338。保留具体卡型资料，不用 OAM 峰值或上市时间替代。',
    refs: refs('g3pcie-ett', 'g3pcie'),
  },
  {
    id: 'gaudi3',
    date: verified,
    before: 'E4M3FN 的具体支持路径待核实',
    after: 'OAM 和 PCIe 两版均记录 INC 的 E4M3FN 量化路径',
    reason: 'INC 根据代际选择最大有限值，PyTorch Bridge 的参考实现也将 Gaudi 2 的上限单独处理。',
    refs: refs('gaudi-inc', 'gaudi-inc-fp8', 'gaudi-fp8-test'),
  },
  {
    id: 'gaudi2',
    date: verified,
    before: 'INT4 的算子支持待核实',
    after: 'Gaudi 2 和 Gaudi 3 均补充分组 INT4 权重反量化，限制输出为 BF16',
    reason: 'PyTorch Bridge 实现与测试区分有符号和无符号输入。该算子不能用来证明原生矩阵能力。',
    refs: refs('gaudi-int4', 'gaudi-int4-test'),
  },
  {
    id: 'gaudi2',
    date: verified,
    before: '2023 版 Gaudi 2 白皮书列 2.45 TB/s',
    after: '标称带宽采用 2025 年跨代表 2.46 TB/s',
    reason: '用同一张表比较 Gaudi 2、3 的 HBM 带宽。原值保留在注释。',
    refs: refs('g2', 'g3'),
  },
  {
    id: 'gaudi3',
    date: verified,
    before: '综述称 BF16 与 FP8 峰值 1.8 PFLOP/s',
    after: 'MME 表值 1,678 TFLOP/s',
    reason: '同一白皮书表 1、5 一致，且明确区分向量引擎。',
    refs: refs('g3', 'gaudi'),
  },
]
