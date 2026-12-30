import type { Change, Device, Support } from '../model'
import { src, refs, fact, cap } from './vendors-shared'

// Match a board to a compiler target first. A similar model name, a deployment
// recipe or a shared driver is insufficient evidence for an instruction.
const projects = {
  'xla-das': 'd4b1411108b5ed3376092326eedb7b72a67d4278',
  'hcu-dcgm': '5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e',
  'vllm-plugin-das': 'f40866137b71798df21ccd6efb4b4e7f2f152c11',
  hytlass: 'e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d',
  'aiter-das': '98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7',
  'composable_kernel-das': '684bab3a499cd8a7f782d6249874839f7e0897b5',
  Moe: '426d3f63845087d3176e655419a6144c150b49c3',
  'humming-das': '7f35fe45656489de4bd2ea2734cc1744c0825e59',
  'triton-das': '40e07c9395c905dbc1f7a57183cc3c8171f439ab',
  'deepgemm-das': '9b78e28fb59569dc90ee6b6b6069bf24473dfff3',
}
const reviewed = '2026-12-30'
function code(id: string, repo: keyof typeof projects, file: string, section: string, scope: string) {
  const sha = projects[repo]
  const title = repo + ' · ' + file.split('/').pop()!.split('#')[0]
  const url = 'https://github.com/HYGON-AI/' + repo + '/blob/' + sha + '/' + file
  return {
    ...src(
      id,
      'HYGON-AI',
      title,
      url,
      (repo === 'hytlass' ? '0.2.0 · ' : '') + sha.slice(0, 7),
      section,
      scope,
      '厂商开源代码',
    ),
    checked: '2026-12-29',
  }
}
const isaSources = [
  code(
    'h-ck-target',
    'composable_kernel-das',
    'include/ck/ck.hpp#L50-L59',
    '设备端 FMA 和向量点积宏',
    'gfx906、gfx926、gfx928、gfx936、gfx938 等目标启用双路 FP16 与四路 INT8 点积。矩阵乘加须另查对应的内建函数。',
  ),
  code(
    'h-ck-dot',
    'composable_kernel-das',
    'include/ck/utility/inner_product.hpp#L74-L176',
    'inner_product · 第 80、167 行',
    '内联汇编分别调用 v_dot2_f32_f16 和 v_dot4_i32_i8，累加器为 FP32 和 INT32。',
  ),
  code(
    'h-ck-mmac',
    'composable_kernel-das',
    'include/ck/utility/hcu_mmac.hpp#L12-L164',
    'HCU MMAC · 编译目标、输入类型和累加寄存器',
    'gfx926 有 FP32 的 K=4 入口。gfx936 和 gfx938 均有 FP64 的 K=4 和有符号 INT4 的 K=64 入口，分别写入 double4_t 和 int32x4_t。',
  ),
  code(
    'h-936-f8',
    'Moe',
    'csrc_for_aiter/936_938/moe_w8a8_fp8_wasp.h#L177-L188',
    'W8A8 FP8 · gfx936 编译分支',
    '海光明确说明 gfx936 缺少原生 FP8 MMAC。保留多架构编译分支不代表能直接执行此指令。',
  ),
  code(
    'h-humming-mmac',
    'humming-das',
    'humming/include/humming/mma/hip/mmac.cuh#L71-L83',
    'gfx938 · FP8 与 BF8 的四种输入顺序',
    '左右输入各自选择 FP8 或 BF8。四个 16×16×32 的 LIT 内建函数均使用 FP32 累加器，参数中没有块缩放因子。',
  ),
  code(
    'h-humming-mx',
    'humming-das',
    'README.md#L10',
    'MXFP8 GEMM · E4M3 元素与 E8M0 缩放因子',
    '每 32 个元素一组。gfx938 用原生 FP8 MMAC，在 HIP 内核中另行应用缩放因子。gfx936 先将 FP8 展开为 FP16。',
  ),
  code(
    'h-isa-features',
    'triton-das',
    'third_party/amd/lib/TritonAMDGPUToLLVM/TargetUtils.cpp#L104-L132',
    'deduceHCUISAFeature · HCU 指令特性表',
    'gfx938 启用 MAMC_FP8，gfx928 和 gfx936 未启用。三者均未启用 MMAC_FP6FP4 和 MMAC_SCALE。特性表仅描述所列目标，不能据此推断板卡型号。',
  ),
  code(
    'h-triton-family',
    'triton-das',
    'third_party/amd/lib/TritonAMDGPUToLLVM/TargetUtils.cpp#L33-L45',
    'deduceISAFamily · HCU 分派',
    '编译器把 gfx928、gfx936、gfx938 和 gfx92a 交给 CDNA3 分支。此处只描述编译器分派，不指代海光的产品代际。',
  ),
  code(
    'h-triton-pass',
    'triton-das',
    'third_party/hcu/lib/TritonHCUTransforms/AccelerateHCUMatmul.cpp#L2451-L2469',
    '指令选择 · 第 500–510、1914–1917、2451–2469 行',
    'CDNA3 分支使用 v3。仅 CDNA4 或带 MMAC_FP6FP4 标记的目标会注册直接处理 F8F6F4 分块缩放的规则。普通矩阵乘加与展开模拟单独注册。',
  ),
  code(
    'h-triton-mmac',
    'triton-das',
    'third_party/hcu/lib/TritonHCUTransforms/MmacGroup.cpp#L57-L85',
    'composeMfmaKeyFor · OCP FP8 输入选择',
    '在 v3 且没有 MAMC_FP8 时，编译器明确报告缺少原生支持，并将两侧 E4M3FN 或 E5M2 操作数都转换为 FP16。',
  ),
  code(
    'h-triton-fp4',
    'triton-das',
    'third_party/hcu/lib/TritonHCUTransforms/MmacGroup.cpp#L288-L299',
    'MMAC 指令表 · 第 288–299、435–446 行',
    '普通 FP4 和读取缩放因子的 FP4 条目分别以 v4、v5 为键。查询版本与操作数类型组合无匹配时，指令选择返回失败。',
  ),
  code(
    'h-triton-upcast',
    'triton-das',
    'third_party/hcu/lib/TritonHCUTransforms/AccelerateHCUMatmul.cpp#L1704-L1846',
    'ScaledBlockedToMFMA · 第 1073–1082、1704–1846 行',
    '此重写要求沿 K 维打包、二维数据，不接受同时传入两侧缩放因子。先用 UpcastMXFPOp 应用单侧缩放并展开成 FP16 或 BF16，再生成普通 DotOp。',
  ),
  code(
    'h-triton-lowering',
    'triton-das',
    'third_party/amd/lib/TritonAMDGPUToLLVM/UpcastMXFPToLLVM.cpp#L99-L200',
    'MXFP 解包与分组 · 第 46、71、99–200 行',
    'E2M1 每字节打包两个值，E4M3 和 E5M2 每字节一个值，每 32 个元素使用一个指数缩放因子。CDNA3 分支用软件展开 MXFP4。',
  ),
  code(
    'h-938-fp4',
    'deepgemm-das',
    'csrc/arch/gfx936_gfx938_shared/paged_mqa_logits/paged_mqa_logits_fp4_row_reuse.cu#L20-L34',
    'Paged MQA · gfx938 FP4 行复用',
    '海光明确说明 gfx938 没有 FP4 MMAC。此内核可转为 E4M3，缩放范围过大时改走 BF16。gfx936 和 gfx928 在此内核使用 BF16。',
  ),
].map((source) => ({ ...source, checked: reviewed }))
export const instructionSources = [
  ...isaSources,
  {
    ...src(
      'h-peer',
      '沐曦集成电路',
      '科创板招股说明书（申报稿）',
      'https://static.sse.com.cn/stock/disclosure/announcement/c/202506/002078_20250630_46TM.pdf#page=184',
      '2025-06-30 · 上交所披露',
      'PDF 第 184 页 · 1-1-183 同行业可比公司主要产品型号',
      '海光信息栏并列 BW100、K100。仅为同行披露，不证明配置、发布或供货。',
      '同行招股书',
    ),
    checked: '2026-12-29',
  },
  {
    ...src(
      'h-ai-log',
      'GPUStack 社区',
      'GPUStack #4380',
      'https://github.com/gpustack/gpustack/issues/4380',
      '问题 #4380',
      '设备 JSON · name 和 compute_capability',
      'K100_AI 枚举为 gfx928，仅为所报环境。',
      '社区实机记录',
    ),
    checked: '2026-12-29',
  },
  {
    ...src(
      'h-ai-z',
      '云轴科技',
      '8 张海光 K100 AI 跑 DeepSeek 1214',
      'https://www.zstack.io/brand-news/news/product-news/7130.html',
      '2026-12-22',
      '单机环境与 W4A8 推理',
      '每卡 64 GiB、gfx928，部署观测不作芯片规格。',
      '方案厂商',
    ),
    checked: '2026-12-29',
  },
  {
    ...src(
      'h-lc',
      'Hong-agent',
      'K100LC-RT4 · REPRODUCE.md',
      'https://raw.githubusercontent.com/Hong-agent/K100LC-RT4/main/REPRODUCE.md',
      'main · 2026-12-29 查阅',
      '§1 环境要求及转换产物',
      'K100_LC、gfx926，RT4 转换推理不能证明原生 NVFP4。',
      '社区部署记录',
    ),
    checked: '2026-12-29',
  },

  {
    ...src(
      'h-channel',
      'HYGON-AI',
      'adapter-das · Qwen3-0.6B Channel-FP8',
      'https://github.com/HYGON-AI/adapter-das/blob/main/docs/history/l15-readiness-202611-log.md#L564-L651',
      '2026-11 · 启动 0129b81 / 跟踪 306c11c dirty',
      '真实 Channel-FP8 checkpoint 启动、FP8 实际路由与 CT 组件数值闭环',
      'SGLang 0.5.22 · baa9bef，11 月 3 日启动。后续 eager trace 的 adapter 含未提交改动。',
      '厂商实验日志',
    ),
    checked: '2026-12-29',
  },
  {
    ...src(
      'h-qwen35',
      'HYGON-AI',
      'inference-cookbook-das · Qwen3.5',
      'https://github.com/HYGON-AI/inference-cookbook-das/blob/main/docs/model-deployment/vllm/qwen3.5.md',
      'main · 2026-12 快照',
      '平台支持 · 第一批 FP8 权重',
      'Qwen3.5-27B-Channel-FP8 的 vLLM 命令限 BW1100。',
      '厂商部署指南',
    ),
    checked: '2026-12-29',
  },
  {
    ...src(
      'h-z100-gfx',
      'DeepGenGroup',
      'DeepGen v1.3.1 · 目标平台清单',
      'https://github.com/DeepGenGroup/DeepGen/releases/tag/v1.3.1',
      'v1.3.1 · 178f76b',
      'Version overview · Support platforms',
      '公开编译器项目明确列出 Hygon DCU Z100 的编译目标 gfx906，具体指令另据海光的 HYTLASS。',
      '开源项目发布记录',
    ),
    checked: '2026-12-29',
  },
  code(
    'h-quant-api',
    'aiter-das',
    'aiter/ops/quant.py#L220-L311',
    'per_group_quant_hip 与 per_1x32_f4_quant_hip',
    '前者的 E4M3FN 输出可显式指定 32 元素组和 E8M0，后者每 32 个元素写入 16 字节 FP4 和一个 E8M0 缩放因子。',
  ),
  code(
    'h-quant-pack',
    'aiter-das',
    'csrc/kernels/quant_kernels.cu#L140-L258',
    '第 38–47 行、140–258 行、1312–1436 行',
    '核对 E8M0 指数写入、E2M1 软件舍入与双元素打包、gfx936 的 E4M3 软件转换和两种入口的实际分发。',
  ),
  code(
    'h-block-cast',
    'aiter-das',
    'csrc/kernels/blockwise_scaled_cast_transpose.cu#L113-L202',
    'd6c_fp8_e5m2_sw 与 d6c_fp8_x4',
    'gfx938 经打包指令转出 E5M2，其他目标使用软件舍入分支。这里只核对 gfx936、gfx938。',
  ),
  code(
    'h-block-spec',
    'aiter-das',
    'docs/blockwise_scaling_cast_transpose.md#L43-L81',
    '输入、输出、分块参数与硬件转换',
    '此入口以 128 个值分块，反量化缩放因子存为 FP32。允许输出 float8_e5m2。',
  ),
  code(
    'h-rotate-fp4',
    'aiter-das',
    'docs/dsv4_rotate_quant.md#L60-L75',
    '第 2 节 · 架构裁剪',
    'gfx936 和 gfx938 缺少原生 E2M1 硬件，未移植旋转后输出 FP4 的接口。独立分组量化另有软件实现。',
  ),
  code(
    'h-rms-quant',
    'aiter-das',
    'docs/rmsnorm_quant.md#L335-L349',
    '第 2 节架构裁剪、第 335–349 行分组量化测试',
    'gfx938 有 BF16 输入、组长 32 的 FP8 与 E8M0 输出测试。gfx936 无此融合输出，独立分组量化另查。',
  ),
  code(
    'h-rms-mx',
    'aiter-das',
    'csrc/kernels/rmsnorm_quant_kernels.cu#L280-L326',
    '分组最大值、E4M3FN 与缩放因子写回',
    '使用最大有限值 448 的 E4M3FN，分组写入缩放因子的八位指数。组长 32 时另有可选重排。',
  ),
  code(
    'h-xla-paths',
    'xla-das',
    'xla/stream_executor/rocm/rocm_compute_capability.h#L138-L146',
    'hcu_ocp_fp8_support 与 hcu_mx_support',
    'OCP FP8 仅列 gfx92a、gfx946，MX 仅列 gfx946。只描述 XLA 的目标判断。',
  ),
  code(
    'h-xla',
    'xla-das',
    'xla/stream_executor/rocm/rocm_compute_capability.h#L94-L100',
    'kSupportedGfxVersions',
    'K100、K100AI、BW1000、BW1100 分别对应 gfx926、gfx928、gfx936、gfx938。仅用于辨认目标，不代表 XLA 启用全部原语。',
  ),
  code(
    'h-dcgm',
    'hcu-dcgm',
    'pkg/dcgm/structs.go#L788-L857',
    'type2name 等设备映射表',
    '记录设备编号与工具回退名称。显存和计算单元映射仅为软件默认值。',
  ),
  code(
    'h-edpp',
    'hcu-dcgm',
    'pkg/dcgm/edpp.go#L54-L55',
    'EDPP 设备类型常量',
    '6320 和 6430 在诊断代码中分别对应 gfx936 与 gfx938。',
  ),
  code(
    'h-driver',
    'hcu-dcgm',
    'pkg/dcgm/compatibility.go#L40-L86',
    'officialCompatibilityMatrix',
    'Z、K 及 BW 九种型号的 DTK 26.04 检查档位为驱动 6.3.30，老版本另列。',
  ),
  code(
    'h-pool',
    'vllm-plugin-das',
    'docs/hcu-ci-k8s-v0281.md#L29-L30',
    'vLLM 0.28.1 · 测试资源池',
    'BW1000 与 BW1100 分别使用 gfx936 和 gfx938 资源池。',
  ),
  code(
    'h-938-host',
    'vllm-plugin-das',
    'docs/validation/v0281-gfx938-provenance.md#L78-L79',
    '验证节点设备信息',
    '8 卡 BW1100 节点报告 gfx938，单卡可见 147440 MiB。该记录不覆盖全部容量。',
  ),
  code(
    'h-target',
    'hytlass',
    'include/hytlass/arch/config.h#L64-L115',
    '按编译目标启用指令',
    'gfx926 有独立实现。gfx928、gfx936、gfx938 共用 MMAC 接口，gfx938 另有 LIT 扩展。',
  ),
  code(
    'h-926',
    'hytlass',
    'include/hute/arch/mma_gfx926.hpp#L41-L73',
    'GFX926_16x16x4_F32F32F32F32_NT',
    '内联汇编直接调用 FP32 矩阵乘加，不能由此推定低精度路径。',
  ),
  code(
    'h-mmac',
    'hytlass',
    'include/hytlass/arch/mmac_gfx9.h#L36-L100',
    'Native MMAC register ABI',
    '分别核对 FP32、TF32、FP16、BF16 和有符号 INT8 的内建函数及累加寄存器。',
  ),
  code(
    'h-dot',
    'hytlass',
    'include/hute/arch/mma_gfx906.hpp#L41-L88',
    'DP4A 与 DP2A',
    '四路 INT8 或两路 FP16 向量点积，适用范围由目标宏限定。',
  ),
  code(
    'h-f8',
    'hytlass',
    'include/hute/arch/mma_gfx938.hpp#L191-L293',
    '16×16×32 LIT MMAC',
    'fp8 与 bf8 的两种同型和两种混合输入都有对应内建函数。',
  ),
  code(
    'h-traits',
    'hytlass',
    'include/hute/atom/mma_traits_gfx938.hpp#L143-L182',
    'MMA_Traits 的 ValTypeA/B/C/D',
    '输入元素类型分别绑定到 E4M3 或 E5M2，C 和 D 为 float。',
  ),
  code(
    'h-f8-encoding',
    'hytlass',
    'include/hytlass/float8.h#L221-L311',
    'FP8 格式常量与特殊编码',
    'E4M3 的最大有限值为 448，保留有符号零。E5M2 最大有限值为 57344。结合 AITER 的 dtype 核对，未推及 FNUZ。',
  ),
  code(
    'h-moe',
    'hytlass',
    'CHANGELOG.md#L10-L19',
    '0.2.0 · LIT MMAC 与 W8A8 MoE GEMM',
    'gfx938 示例接受 FP8、INT8，gfx936 示例接受 INT8。反量化在写回前按行、列执行。',
  ),
  code(
    'h-f8-test',
    'aiter-das',
    'op_tests/test_grouped_gemm.py#L62-L99',
    'DTYPE_MAP 和 FP8_SUPPORTED_ARCHS',
    '测试明确指定 float8_e4m3fn、float8_e5m2，说明 gfx936 缺少 FP8 MMAC，gfx938 启用测试。',
  ),
  code(
    'h-upconvert',
    'aiter-das',
    'csrc/kernels/dsv4_gather_upconvert.cu#L50-L109',
    'dsv4_fp8_pair_to_bf16x2',
    'gfx936 软件解码 E4M3FN，gfx938 使用打包转换。两者均用 FP32 缩放后转入 BF16。',
  ),
]

const codes: Record<string, string> = {
  z100l: '55b7',
  k100: '62b7',
  'k100-ai': '6210',
  bw10: '6360',
  bw100: '6370',
  bw150: '6320',
  bw1100: '6430',
  'bw1100-96': '6430',
}
const profiles: Record<string, [string, ...string[]]> = {
  z100: ['gfx906', 'h-z100-gfx'],
  z100sm: ['gfx906', 'h-z100sm-env'],
  z100l: ['gfx906', 'z100l-exp'],
  'z100l-16': ['gfx906', 'h-zl-nodes'],
  k100: ['gfx926', 'h-xla'],
  'k100-64': ['gfx926', 'h-xla', 'h-k100-64-cluster'],
  bw100: ['gfx936', 'h-bw100-host', 'h-bw100-run'],
  'k100-ai': ['gfx928', 'h-xla'],
  'k500sm-ai': ['gfx928', 'h-k500sm-run'],
  bw150: ['gfx936', 'h-dcgm', 'h-edpp', 'bw150-exp'],
  bw1000: ['gfx936', 'h-xla', 'h-pool'],
  bw1100: ['gfx938', 'h-xla', 'h-pool', 'h-938-host'],
  'bw1100-96': ['gfx938', 'h-xla', 'h-pool', 'h-bw96'],
  bw1102: ['gfx938', 'h-flash-938'],
}
export function hygonTargetFor(
  deviceId: string,
): { readonly target: string; readonly refs: readonly string[] } | undefined {
  if (!Object.hasOwn(profiles, deviceId)) return
  const [target, ...ids] = profiles[deviceId]
  return { target, refs: refs(...ids) }
}
// New boards have separate provenance and history. These entries describe
// revisions to the previously published instruction records only.
const tritonDispatch = ['h-isa-features', 'h-triton-family', 'h-triton-pass']
export const instructionChanges: Change[] = [
  ...['k100-ai', 'k500sm-ai'].map((id) => ({
    id,
    date: reviewed,
    before: '未区分 gfx928 在 Triton-DAS 上的模拟与原生输入',
    after: '仅限 Triton-DAS 40e07c9，单列 FP8 转 FP16、MX 单侧展开及普通 E2M1 的指令限制',
    reason: '按 gfx928 的分派规则与指令表核查。模拟计算不能计入直接读取对应低精度输入的 MMAC。',
    refs: refs(
      ...profiles[id].slice(1),
      ...tritonDispatch,
      'h-triton-mmac',
      'h-triton-fp4',
      'h-triton-upcast',
      'h-triton-lowering',
    ),
  })),
  ...['z100', 'z100l', 'z100l-16', 'k100', 'k100-64', 'k100-ai'].map((id) => {
    const [target, ...ids] = profiles[id]
    const alreadyListed = target === 'gfx906'
    return {
      id,
      date: reviewed,
      before: alreadyListed ? '向量点积仅引 HYTLASS' : '未单列两种向量点积指令',
      after: target + ' 的 FP16 和 INT8 分别以 FP32 和 INT32 累加，归入非矩阵向量点积',
      reason: '按海光 Composable Kernel 设备端的编译目标和汇编实现交叉核对。点积不增加矩阵支持项。',
      refs: refs(...ids, 'h-ck-target', 'h-ck-dot', ...(target === 'gfx926' ? ['h-ck-mmac'] : [])),
    }
  }),
  ...['bw100', 'bw150', 'bw1000', 'bw1100', 'bw1100-96'].map((id) => {
    const [target, ...ids] = profiles[id]
    const packed = target === 'gfx938'
    return {
      id,
      date: reviewed,
      before: '未列 FP64 和 INT4 矩阵指令，MX 格式只列量化输出',
      after: '补入 FP64 和有符号 INT4 矩阵乘加，区分 FP8 输入、指令外缩放、普通 E2M1 与 MXFP4 的矩阵限制',
      reason: packed
        ? 'gfx938 有四种 FP8 输入组合。Humming 在 MMAC 外应用分组缩放因子，DeepGEMM 明确此目标没有 FP4 MMAC。'
        : 'gfx936 没有原生 FP8 MMAC。Humming 先将元素展开为 FP16，Triton-DAS 此版本未启用 FP4 和分块缩放矩阵指令。',
      refs: refs(
        ...ids,
        'h-ck-mmac',
        'h-isa-features',
        'h-humming-mx',
        'h-938-fp4',
        packed ? 'h-humming-mmac' : 'h-936-f8',
      ),
    }
  }),
]
const shapes = [
  ['fp32', 8, 'f32'],
  ['tf32', 8, 'tf32'],
  ['fp16', 16, 'f16'],
  ['bf16', 16, 'bf16'],
  ['int8', 32, 'i8'],
] as const
function operations(target: string, ids: string[]): Support[] {
  const software = 'HYTLASS 0.2.0 · ' + target
  const ck = 'Composable Kernel 684bab3 · ' + target
  const mmac = (
    format: string,
    k: number,
    fn: string,
    detail: string,
    extra: string[],
    options: Partial<Support> = {},
  ) => {
    const result = format === 'int8' || format === 'int4' ? 'INT32' : format === 'fp64' ? 'FP64' : 'FP32'
    const type = format.toUpperCase()
    return cap(format, 'matrix', target + ' 调用 ' + fn + '。' + detail, [...ids, 'h-target', ...extra], {
      software,
      operation: '矩阵乘加',
      instruction: 'MMAC',
      layout: 'M × N × K = 16 × 16 × ' + k,
      input: type + ' × ' + type,
      acc: result,
      output: result,
      ...options,
    })
  }
  const rows: Support[] = []
  if (target === 'gfx926') {
    rows.push(
      mmac('fp32', 4, 'v_mmac_16x16x4_f32', '普通 K100 的汇编路径独立于 K100-AI。', ['h-926', 'h-ck-mmac']),
    )
  } else if (['gfx928', 'gfx936', 'gfx938'].includes(target)) {
    for (const [format, k, token] of shapes) {
      rows.push(
        mmac(
          format,
          k,
          '__builtin_hcu_mmac_' + (format === 'int8' ? 'i32' : 'f32') + '_16x16x' + k + token,
          '累加和输出均按矩阵指令的寄存器类型记录，最终写回类型由算子决定。',
          ['h-mmac', 'h-ck-mmac'],
        ),
      )
    }
  }
  if (!['gfx906', 'gfx926', 'gfx928', 'gfx936', 'gfx938'].includes(target)) return rows
  const ckOnly = target === 'gfx926' || target === 'gfx928'
  for (const [format, instruction, n, acc] of [
    ['fp16', 'v_dot2_f32_f16', 2, 'FP32'],
    ['int8', 'v_dot4_i32_i8', 4, 'INT32'],
  ] as const) {
    rows.push(
      cap(
        format,
        'native',
        target + ' 上对两组 ' + n + ' 个元素做向量点积并累加，独立于 MMAC。',
        [...ids, 'h-ck-target', 'h-ck-dot', ...(ckOnly ? [] : ['h-target', 'h-dot'])],
        {
          operation: '向量点积',
          software: ckOnly ? ck : software,
          instruction,
          input: format.toUpperCase(),
          acc,
          output: acc,
        },
      ),
    )
  }
  if (target === 'gfx928') return rows.concat(triton928(ids))
  if (target !== 'gfx936' && target !== 'gfx938') return rows
  rows.push(
    mmac(
      'fp64',
      4,
      '__builtin_hcu_mmac_16x16x4_f64_vstep',
      '两个输入均为双精度，累加器和结果寄存器使用 double4_t。',
      ['h-ck-mmac'],
      { software: ck },
    ),
    mmac(
      'int4',
      64,
      '__builtin_hcu_mmac_i32_16x16x64_i4',
      '两侧均为有符号四位整数，按 INT32 累加。此指令不能证明支持 FP4。',
      ['h-ck-mmac'],
      { software: ck },
    ),
  )
  const packed = target === 'gfx938'
  for (const format of ['e4m3fn', 'e5m2']) {
    const type = format.toUpperCase(),
      other = format === 'e4m3fn' ? 'E5M2' : 'E4M3FN'
    const token = format === 'e4m3fn' ? 'fp8' : 'bf8'
    if (packed)
      rows.push(
        mmac(
          format,
          32,
          '__builtin_hcu_mmac_f32_16x16x32_' + token + '_' + token + '_lit_lts',
          '与 ' + other + ' 混合输入时，两种左右顺序均有独立指令。四种组合均按 FP32 累加，不延伸至 FNUZ。',
          ['h-f8', 'h-traits', 'h-f8-encoding', 'h-f8-test', 'h-moe', 'h-humming-mmac', 'h-isa-features'],
          {
            instruction: 'LIT MMAC',
            input: type + ' × ' + type + '，或 ' + type + ' 与 ' + other + ' 混合',
            scale: '该指令不接收块缩放因子。W8A8 MoE 示例在写回前按 token 和通道反量化。',
          },
        ),
      )
    else
      rows.push(
        cap(
          format,
          'no',
          '海光 MoE 内核和 AITER 分组 GEMM 测试均明确说明 gfx936 没有原生 FP8 MMAC。可另行存储或转换 FP8。',
          [...ids, 'h-f8-test', 'h-moe', 'h-936-f8', ...tritonDispatch, 'h-triton-mmac'],
          {
            operation: '原生矩阵乘加',
            instruction: 'MMAC',
            software: 'AITER 98c21f4 · gfx936',
            input: type,
          },
        ),
      )
  }
  rows.push(
    cap(
      'e4m3fn',
      'convert',
      (packed ? 'gfx938 使用硬件打包指令。' : 'gfx936 以软件拆解符号、指数和尾数。') +
        '此处只记录缓存数据的格式转换。',
      [...ids, 'h-upconvert'],
      {
        operation: 'KV 缓存转换',
        instruction: packed ? 'v_cvt_pk_f32_fp8' : '软件解码',
        software: 'AITER 98c21f4 · ' + target,
        input: 'E4M3FN',
        scale: '解码为 FP32 后乘缩放因子',
        output: 'BF16',
      },
    ),
  )
  return rows.concat(quantization(target, ids), lowPrecisionLimits(target, ids))
}

// Keep the scope in the visible detail as well as the software field. These
// are lowering rules of one compiler revision, not blanket hardware claims.
function triton928(ids: string[]): Support[] {
  const software = 'Triton-DAS 40e07c9 · gfx928'
  const scope = '仅限 ' + software + '。'
  const common = [...ids, ...tritonDispatch]
  const rows: Support[] = []
  for (const format of ['e4m3fn', 'e5m2']) {
    const input = format.toUpperCase()
    const refs = [...common, 'h-triton-mmac']
    rows.push(
      cap(
        format,
        'no',
        scope + '该目标走 v3 指令选择，未启用 MAMC_FP8。编译器明确提示缺少原生 FP8 支持。',
        refs,
        {
          software,
          operation: '原生矩阵乘加',
          instruction: 'MMAC',
          input,
        },
      ),
      cap(
        format,
        'emulate',
        scope +
          '矩阵乘的两侧输入均为 E4M3FN 或 E5M2 时，编译器先将两侧转换为 FP16，再选择 FP16 矩阵乘加。未验证实机性能。',
        refs,
        {
          software,
          operation: 'FP8 矩阵乘模拟',
          instruction: 'FP8 → FP16 MMAC',
          input,
        },
      ),
    )
  }
  rows.push(
    cap(
      'e2m1',
      'no',
      scope + '此目标使用 v3。指令表中的普通 E2M1 入口需要 v4，v3 无匹配项时指令选择失败。',
      [...common, 'h-triton-fp4'],
      {
        software,
        operation: '原生矩阵乘加',
        instruction: 'MMAC',
        input: 'E2M1',
        scale: '无块缩放因子',
      },
    ),
  )
  for (const format of ['mxfp8', 'mxfp4']) {
    const input = format.toUpperCase()
    const scale =
      '每 32 个 ' + (format === 'mxfp8' ? 'E4M3 或 E5M2' : 'E2M1') + ' 元素共享 1 个 E8M0 缩放因子'
    rows.push(
      cap(
        format,
        'no',
        scope + '该目标不满足直接读取分组缩放因子的指令条件，编译器未启用 F8F6F4 分块缩放规则。',
        [...common, 'h-triton-fp4'],
        {
          software,
          operation: '原生矩阵乘加',
          instruction: 'MMAC_SCALE',
          input,
          scale,
        },
      ),
      cap(
        format,
        'emulate',
        scope +
          '单侧带缩放因子时，先展开为 BF16，再做普通矩阵乘。另一侧为 FP16 时改用 FP16。此规则拒绝两侧同时传入缩放因子，未验证实机运行。',
        [...common, 'h-triton-upcast', 'h-triton-lowering'],
        {
          software,
          operation: '单侧分块缩放模拟',
          instruction: 'UpcastMXFPOp → DotOp',
          input,
          scale,
          layout: '二维，沿 K 维打包',
        },
      ),
    )
  }
  return rows
}

// An explicit native-instruction limitation can coexist with software packing,
// conversion or a working GEMM kernel that uses a different instruction.
function lowPrecisionLimits(target: 'gfx936' | 'gfx938', ids: string[]): Support[] {
  const packed = target === 'gfx938'
  const software = 'Triton-DAS 40e07c9 · ' + target
  const operation = '原生矩阵乘加'
  const fp4 = packed
    ? '海光 DeepGEMM 明确说明 gfx938 没有 FP4 MMAC。示例内核将 E2M1 转为 E4M3 或 BF16 后再计算。'
    : '海光 Triton-DAS 40e07c9 的 gfx936 目标未开放 MMAC_FP6FP4 和 MMAC_SCALE。DeepGEMM 对应内核先转为 BF16。此结论限于所列指令版本。'
  return [
    cap(
      'mxfp8',
      'no',
      (packed
        ? 'gfx938 使用普通 FP8 MMAC，HIP 内核在指令之外应用分组缩放因子。'
        : 'gfx936 先将 FP8 元素展开为 FP16，再交给 FP16 MMAC。') +
        'Humming 可执行 MXFP8 GEMM，该目标没有直接读取块缩放因子的 MMAC_SCALE 路径。',
      [...ids, ...tritonDispatch, 'h-humming-mx', packed ? 'h-humming-mmac' : 'h-936-f8'],
      {
        software,
        operation,
        instruction: 'MMAC_SCALE',
        input: 'MXFP8',
        scale: 'Humming 示例每 32 个 E4M3 元素共享 1 个 E8M0 缩放因子，由指令外处理。',
      },
    ),
    ...['e2m1', 'mxfp4'].map((format) =>
      cap(
        format,
        'no',
        fp4 +
          (format === 'e2m1'
            ? '这里核对的是不带块缩放因子的 E2M1 输入。'
            : '这里核对的是同时读取 E2M1 元素和块缩放因子的指令。独立量化仍可输出 MXFP4。'),
        [
          ...ids,
          ...tritonDispatch,
          'h-triton-fp4',
          'h-938-fp4',
          ...(format === 'mxfp4' ? ['h-quant-pack'] : []),
        ],
        {
          software,
          operation,
          instruction: format === 'e2m1' ? 'MMAC' : 'MMAC_SCALE',
          input: format.toUpperCase(),
          scale: format === 'e2m1' ? '无块缩放因子' : '每 32 个 E2M1 元素共享 1 个 E8M0 缩放因子',
        },
      ),
    ),
  ]
}

// Standalone group quantization, fused RMSNorm and the rotation kernel have
// separate dispatch rules. Output formats do not imply any MMAC instruction.
function quantization(target: 'gfx936' | 'gfx938', ids: string[]): Support[] {
  const packed = target === 'gfx938'
  const software = 'AITER 98c21f4 · ' + target
  const mx = [...ids, 'h-quant-api', 'h-quant-pack']
  const scale = '每 32 个元素共享 1 个 E8M0 缩放因子'
  const input = 'FP16 或 BF16'
  return [
    cap(
      'e5m2',
      'convert',
      (packed ? '使用硬件打包转换。' : '用软件舍入和打包写入 E5M2。') +
        '仅确认分块转换输出，不代表原生矩阵乘加。',
      [...ids, 'h-block-spec', 'h-block-cast'],
      {
        software,
        operation: '分块量化与转置',
        instruction: packed ? '__builtin_hcu_cvt_pk_bf8_f32' : 'd6c_fp8_e5m2_sw',
        input: 'FP32、FP16 或 BF16',
        output: 'E5M2',
        scale: '每 128 个元素一组，反量化缩放因子存为 FP32',
      },
    ),
    cap(
      'mxfp8',
      'convert',
      '独立分组量化须显式指定组长 32、E4M3FN 和 E8M0。' +
        (packed
          ? '融合 RMSNorm 另有组长 32 的 BF16 输入测试。'
          : '元素经软件转换。融合 RMSNorm 不提供此输出。') +
        '此处仅记录量化输出。MXFP8 矩阵乘加的实现另列。',
      [...mx, 'h-rms-quant', ...(packed ? ['h-rms-mx'] : [])],
      {
        software,
        operation: '分组量化',
        instruction: 'per_group_quant_hip',
        input,
        output: 'MXFP8（E4M3FN）',
        scale,
      },
    ),
    cap('e8m0', 'convert', '分组量化将缩放因子的八位指数写入单独的字节数组。仅作为缩放因子输出。', mx, {
      software,
      operation: '写入缩放因子',
      input,
      output: 'E8M0',
      scale,
    }),
    ...['mxfp4', 'e2m1'].map((format) =>
      cap(
        format,
        'convert',
        '先按块缩放，再用软件就近舍入为 E2M1，中点取偶。每两个值打包为一字节。该路径仅输出量化数据。',
        mx,
        {
          software,
          operation: '分组量化与打包',
          instruction: 'per_1x32_f4_quant_hip',
          input,
          output: 'MXFP4（E2M1）',
          scale,
        },
      ),
    ),
    cap(
      'e2m1',
      'no',
      '按 AITER 该版本的说明，此目标未提供原生 E2M1 旋转量化接口。独立的分组量化仍可软件打包。',
      [...ids, 'h-rotate-fp4'],
      { software, operation: '原生旋转量化输出', instruction: 'rotate_activation_fp4quant', output: 'E2M1' },
    ),
  ]
}

const observations: Record<string, string> = {
  bw100: '仅适用于社区实机报告 gfx936 的 BW100，先核对设备目标。',
  'k100-64': '按部署者所列 K100 64 GB、gfx926 核对，不适用于 K100-AI。',
  'bw1100-96': '96 GB 部署表未单列编译目标，按 BW1100 型号匹配，使用前请核实设备报告 gfx938。',
  z100sm: '仅适用于报告 gfx906 的 Z100SM 设备。',
  'k500sm-ai': '仅适用于实机报告 gfx928 的 K500SM_AI。未套用 K100-AI 的部署条件。',
  bw1102: '按海光测试记录中的 BW1102、gfx938 核对。实际使用前请复核设备报告的目标。',
}
export function identifyBoard(device: Device): Device {
  const { id } = device
  const code = codes[id]
  const software = [
    ...(device.software ?? []),
    ...(['bw1000', 'bw100', 'bw10', 'bw150', 'bw1100', 'bw1100-96'].includes(id)
      ? [
          fact(
            '光合 · 驱动与固件',
            '开发指南推荐 z-rock-6.3.28-1.3.0b 和 VBIOS z.6.312.002400Q.998006。与 DTK 26.04 诊断检查版本分开，不能据同一驱动确定编译目标。',
            'dcu-guide',
          ),
        ]
      : []),
    ...(['bw1100', 'bw1100-96'].includes(id)
      ? [
          fact(
            'Step-5-Preview · FP8 KV Cache',
            id === 'bw1100-96'
              ? 'vLLM 0.28.1 的 8 卡 IFB 命令采用 TP8、专家并行和 fp8_e4m3 缓存。'
              : 'vLLM 0.28.1 的 144 GB 档分列单机 8 卡 Prefill 和 Decode，开启 fp8_e4m3 缓存。未据此推断权重编码或训练能力。',
            'h-bw96',
          ),
        ]
      : []),
    ...(id === 'bw1100'
      ? [
          fact(
            'Channel-FP8 · 推理实测',
            'BW1100 / gfx938，日志未核定显存档。HIP 6.3.26113、Torch 2.11、SGLang 0.5.22，TP1、BF16 compute。Qwen3-0.6B 权重逐通道、激活动态逐 token，跳过 lm_head。eager 与 graph 均生成。后续 eager 跟踪（306c11c，工作区有改动）记录 gfx938 F8SS 共 1008 次，未据此推断硬件编码、累加类型、FP4 或训练。',
            'h-channel',
            'h-xla',
          ),
        ]
      : []),
    ...(['bw1000', 'bw1100'].includes(id)
      ? [
          fact(
            'vLLM · Qwen3.5-27B-Channel-FP8',
            id === 'bw1100'
              ? '本版提供启动命令，未核实运行结果。'
              : '本版明确不支持该权重。仅限此部署表，其他模型和算子另核。',
            'h-qwen35',
          ),
        ]
      : []),
    ...(code
      ? [fact('设备类型', code + ' · hcu-dcgm 名称回退表。请同时核对设备实际报告的型号。', 'h-dcgm')]
      : []),
    ...(['z100sm', 'k500sm-ai', 'bw1102'].includes(id)
      ? []
      : [
          fact(
            '驱动兼容性',
            'hcu-dcgm 的 DTK 26.04 检查档位为 6.3.30。其他版本请按型号另查兼容表和 VBIOS。',
            'h-driver',
          ),
        ]),
  ]
  if (id === 'k100-ai')
    software.push(
      fact(
        'K100_AI · 实机枚举',
        'GPUStack #4380 的设备 JSON 与云轴 8 卡推理环境均报告 gfx928。仅为部署观测。',
        'h-ai-log',
        'h-ai-z',
      ),
    )
  if (id === 'k100')
    software.push(
      fact(
        '另型号 · K100_LC',
        '独立复现的 K100_LC 为 gfx926，模型转换为 RT4 推理，未证实原生 NVFP4。本页 K100 目标单独取自海光 XLA 型号表。',
        'h-lc',
        'h-xla',
      ),
    )
  if (!Object.hasOwn(profiles, id)) return { ...device, software }
  const [target, ...ids] = profiles[id]
  if (['gfx926', 'gfx928', 'gfx936', 'gfx938'].includes(target))
    software.push(
      fact(
        'XLA-DAS · ' + target,
        'd4b1411 中 hcu_ocp_fp8_support() 和 hcu_mx_support() 对该目标均返回 false。只描述 XLA 路由，不能排除 HYTLASS 指令或 AITER 转换。',
        'h-xla-paths',
        ...ids,
      ),
    )
  if (target === 'gfx936' || target === 'gfx938')
    software.push(
      fact(
        'Humming · MXFP8 GEMM',
        '7f35fe4 支持每 32 个 E4M3 元素共享 1 个 E8M0 缩放因子。' +
          (target === 'gfx938'
            ? 'gfx938 调用 FP8 MMAC，在 HIP 内核中另行应用缩放因子。'
            : 'gfx936 将 FP8 元素展开为 FP16 后再做矩阵乘加。') +
          '这里记录编译目标的算子实现，未验证该卡的运行结果。',
        'h-humming-mx',
        'h-isa-features',
        ...ids,
      ),
    )
  const caveat =
    observations[id] ??
    (id === 'k100'
      ? '海光 XLA-DAS d4b1411 明列 K100，未采用后缀版推断。具体部署请核对枚举。'
      : '按型号和编译目标核对指令，实际软件能否调用取决于工具链和算子版本。')
  return {
    ...device,
    updated: reviewed,
    software,
    aliases: [...new Set([...(device.aliases ?? []), target])],
    compute: [fact('编译目标', target + ' · ' + caveat, ...ids), ...(device.compute ?? [])],
    refs: [...new Set([...device.refs, ...refs(...ids)])],
    support: [
      ...operations(target, ids).map((row) =>
        observations[id] ? { ...row, detail: caveat + row.detail } : row,
      ),
      ...device.support,
    ],
  }
}
