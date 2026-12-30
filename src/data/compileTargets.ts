import type { Device, Fact, Source } from '../model'
import { hygonTargetFor } from './hygonMmac'
import { fact } from './vendors-shared'

const sourceDefaults = { checked: '2026-12-30', org: 'HYGON-AI', kind: '厂商开源代码' }
export const compilerSources: Source[] = [
  {
    id: 'v-h-ck-bw200',
    title: 'composable_kernel-das · grouped_gemm_fp32_accumulate_perf.md',
    url: 'https://github.com/HYGON-AI/composable_kernel-das/blob/684bab3a499cd8a7f782d6249874839f7e0897b5/example_hcu/ck_tile/19_grouped_gemm/grouped_gemm_fp32_accumulate_perf.md#L33',
    version: '684bab3',
    section: 'Grouped GEMM · 测试环境',
    scope: '实测环境将 BW200 / UBB BW1000 列在 gfx936。未列出独立的产品发布信息。',
    ...sourceDefaults,
  },
  {
    id: 'v-h-1300-lc',
    title: 'lightop · situ_fp8_quant.md',
    url: 'https://github.com/HYGON-AI/lightop/blob/2d6c31083c25fc23344a53955de8fffb3999873c/docs/situ_fp8_quant.md#L70',
    version: '2d6c310',
    section: 'Standalone build 测试条件',
    scope: 'BW1300_LC 用于 gfx938 的原位量化测试。未据此登记单独的产品配置。',
    ...sourceDefaults,
  },
  {
    id: 'v-h-aiter-map',
    title: 'aiter-das · arch_info.py',
    url: 'https://github.com/HYGON-AI/aiter-das/blob/98df45f6ad585bd44233f83af9bc20d5a2b66016/aiter/ops/triton/utils/arch_info.py#L5-L10',
    version: '98df45f',
    section: '架构名称表和 is_fp4_avail',
    scope: '映射 K200_AI、BW200、BW200B，并将这个模块的 FP4 入口限于 gfx946。',
    ...sourceDefaults,
  },
  {
    id: 'v-h-mmac-cycles',
    title: 'SkillHub · hcu_specs.py',
    url: 'https://github.com/HYGON-AI/SkillHub/blob/39ac1e982a0f3cfdf512553bc464d4d170113b3e/skills/hygon-triton-kernel-optimizer/scripts/hcu_specs.py#L48-L68',
    version: '39ac1e9',
    section: 'HcuModelSpec 与 MMAC 周期表',
    scope: 'gfx92a 的模型参数列出 FP8 和 FP4 K=32。算子优化模型中的周期数不能当作实测峰值。',
    ...sourceDefaults,
  },
  {
    id: 'v-h-946-mx8',
    title: 'triton-das · test_hcu_gluon_pipeline.py',
    url: 'https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/python/test/unit/language/test_hcu_gluon_pipeline.py#L893-L956',
    version: '40e07c9',
    section: '第 34–39、893–956 行 · explicit_mxfp8',
    scope: '测试限定 gfx946，按 32 个 E4M3 元素共享指数，检查生成的汇编中有 v_mmac_scale。',
    ...sourceDefaults,
  },
  {
    id: 'v-h-946-llvm',
    title: 'xla-das · IntrinsicsHCU.td',
    url: 'https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/third_party/llvm/IntrinsicsHCU.td#L565-L625',
    version: 'd4b1411',
    section: 'gfx946 intrinsics · 普通与缩放 MMAC',
    scope: '区分普通 FP4、混合 FP8/FP6/FP4 和带缩放因子的内建函数。',
    ...sourceDefaults,
  },
  {
    id: 'v-h-946-f4',
    title: 'triton-das · native-fp4-bf16-accumulator.mlir',
    url: 'https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/test/Conversion/hcu/native-fp4-bf16-accumulator.mlir#L11-L27',
    version: '40e07c9',
    section: 'FileCheck · fp4_acc_bf16',
    scope: 'gfx946 的 E2M1 × E2M1 未传块缩放因子，LLVM 校验 BF16 累加器和 16×16×64 调用。',
    ...sourceDefaults,
  },
  {
    id: 'v-h-946-mx4',
    title: 'BoltOPs · gemm_w4a4.py',
    url: 'https://github.com/HYGON-AI/BoltOPs/blob/74bb0cb3f79802713129982b9b29560bcedda9d7/boltops/gemm/gemm_w4a4.py#L20-L69',
    version: '74bb0cb',
    section: 'gemm_w4a4 · 预量化输入',
    scope: 'gfx946 输入为两组打包的 E2M1，沿 K 每 32 项提供一个 E8M0。',
    ...sourceDefaults,
  },
]

type Profile = { id: string; names: string[]; summary: string; facts: Fact[] }
export interface CompileTarget extends Profile {
  vendor: string
  mappings: { device: string; refs: string[] }[]
  updated: string
}

// A compiler target is never a configuration. Names in project code have no SKU semantics.
const profiles: Profile[] = [
  {
    id: 'gfx906',
    names: ['Z100', 'Z100L', 'Z100SM'],
    summary: 'FP16 点积以 FP32 累加。仅凭点积或板卡标称算力不能确认 FP16 矩阵乘。',
    facts: [
      fact(
        '向量点积',
        'v_dot2_f32_f16 对两对 FP16 做点积，结果加到 FP32 累加器。',
        'h-ck-target',
        'h-ck-dot',
        'h-dot',
      ),
      fact(
        '适用范围',
        '按海光后端和型号环境核对。不要将相同 gfx 名称的其他厂商设备归入本表。',
        'h-z100-gfx',
        'z100l-exp',
        'h-z100sm-env',
      ),
    ],
  },
  {
    id: 'gfx926',
    names: ['K100', 'K100_LC'],
    summary: 'K100 的 FP32 MMAC 有汇编记录。FP16 另有点积路径，与 K100-AI 分开核对。',
    facts: [
      fact('设备名', '海光的 XLA 映射标记 K100。K100_LC 见社区复现记录，仅作名称线索。', 'h-xla', 'h-lc'),
      fact(
        '矩阵乘加',
        '汇编使用 v_mmac_16x16x4_f32。FP16 点积不计作 FP16 MMAC。',
        'h-926',
        'h-ck-target',
        'h-ck-dot',
      ),
    ],
  },
  {
    id: 'gfx928',
    names: ['K100_AI', 'K100-AI', 'K500SM_AI'],
    summary: 'K100-AI 与 K500SM_AI 有各自的型号依据。可核实 FP16 与 BF16 矩阵乘加。',
    facts: [
      fact(
        '型号对应',
        'XLA 中的 K100AI 对应 gfx928，K500SM_AI 另有设备运行记录。',
        'h-xla',
        'h-ai-log',
        'h-k500sm-run',
      ),
      fact('矩阵乘加', '按 HYTLASS 架构条件核对 FP16、BF16、TF32、FP32 和 INT8。', 'h-target', 'h-mmac'),
      fact(
        '编译器限制',
        'Triton-DAS 40e07c9 将两侧的 FP8 转成 FP16，再做矩阵乘加。MX 的单侧展开另行处理。该版本无法证明其他后端的能力。',
        'h-triton-family',
        'h-isa-features',
        'h-triton-mmac',
        'h-triton-upcast',
        'h-triton-pass',
      ),
    ],
  },
  {
    id: 'gfx936',
    names: ['BW100', 'BW150', 'BW1000', 'BW200', 'UBB BW1000'],
    summary: '矩阵单元支持 FP16 与 BF16。这个目标的 FP8 软件转换不构成 FP8 MMAC。',
    facts: [
      fact(
        '工程名称',
        'Grouped GEMM 的测试环境并列 BW200 / UBB BW1000，未将这些名称拆成独立商品。',
        'h-ck-bw200',
        'h-aiter-map',
        'h-xla',
      ),
      fact(
        '指令范围',
        '有整型 INT4 与双精度 FP64 MMAC。该后端明确限制 FP8 MMAC。',
        'h-ck-mmac',
        'h-936-f8',
        'h-isa-features',
      ),
      fact(
        '映射争议',
        'BW10 的设备与计算单元记录尚需交叉核实。不能将本目标的矩阵能力直接套用到 BW10。',
        'h-bw-code',
        'h-bw10-table',
        'h-bw10-node',
        'h-bw10-gemm',
      ),
    ],
  },
  {
    id: 'gfx938',
    names: ['BW1100', 'BW1102', 'BW1300', 'BW1300_LC', 'BW200B'],
    summary: '普通 FP8 的两种输入可交叉组合。矩阵指令外的分组缩放单独列出。',
    facts: [
      fact(
        '设备名',
        'Flash Train 列出 BW1100、BW1102 和 BW1300，LightOP 另有 BW1300_LC。BW200B 为 AITER 代码名。',
        'h-flash-938',
        'h-1300-lc',
        'h-aiter-map',
      ),
      fact(
        'FP8 乘数',
        'E4M3FN 与 E5M2 两侧各可任选，16 × 16 × 32 分块，FP32 累加。',
        'h-f8',
        'h-traits',
        'h-f8-encoding',
        'h-humming-mmac',
      ),
      fact(
        '缩放边界',
        '此处的 MMAC 不读取块缩放因子，HIP 内核另行缩放。Triton 未启用 MMAC_SCALE 和 MMAC_FP6FP4。',
        'h-isa-features',
        'h-humming-mx',
        'h-938-fp4',
      ),
      fact(
        '实现差异',
        'XLA 的 OCP FP8 判断未列 gfx938。HYTLASS 的具体 MMAC 调用可以证明另一条指令路径，两者的适用范围不同。',
        'h-xla-paths',
        'h-f8',
      ),
    ],
  },
  {
    id: 'gfx92a',
    names: ['K200_AI', 'K200AI', 'YueYing'],
    summary: 'K200_AI 出现在代码映射中。指令资料列出 FP8 和普通 FP4 K=32，未确认商品配置。',
    facts: [
      fact(
        '目标名称',
        'XLA 和 AITER 分别使用 K200AI 与 K200_AI。没有据此填写发布年、容量或单卡峰值。',
        'h-xla',
        'h-aiter-map',
      ),
      fact(
        'FP4 证据差异',
        '优化器的周期表列出普通 FP4 K=32，Triton 启用 MMAC_FP6FP4。所查 AITER 入口只放行 gfx946。尚不足以列出该型号的具体 FP4 操作数组合。',
        'h-mmac-cycles',
        'h-isa-features',
        'h-aiter-map',
      ),
      fact(
        'FP8 与缩放',
        '周期表列出 FP8，本版 Triton 未为 gfx92a 启用 MMAC_SCALE。',
        'h-mmac-cycles',
        'h-isa-features',
      ),
    ],
  },
  {
    id: 'gfx946',
    names: [],
    summary: '编译测试区分普通 E2M1、MXFP4 与 MXFP8。尚无依据将目标绑定到 S4000。',
    facts: [
      fact(
        '普通 E2M1',
        '测试对 E2M1 × E2M1 不传块缩放因子，检查 16 × 16 × 64、BF16 累加的 LLVM 调用。',
        'h-946-f4',
        'h-946-llvm',
      ),
      fact(
        'MXFP4',
        'BoltOPs 的两个乘数均为打包的 E2M1。两侧沿 K 每 32 个值共享一个 E8M0 缩放因子。',
        'h-946-mx4',
        'h-946-llvm',
      ),
      fact(
        'MXFP8',
        'Triton 要求 gfx946，以 E4M3FN 作为两侧乘数，每 32 项共享一个指数，并检查汇编含 v_mmac_scale。',
        'h-946-mx8',
        'h-isa-features',
      ),
    ],
  },
  {
    id: 'gfx948',
    names: [],
    summary: 'Triton 特性表列出块缩放与低位宽矩阵功能。具体型号及其输入组合未核实。',
    facts: [
      fact(
        '已列特性',
        'MMAC_FP6FP4、MMAC_SCALE 和 16 位累加特性同时启用。特性开关不能确定某个具体格式的全部参数。',
        'h-isa-features',
      ),
      fact(
        '核实边界',
        '所查 MXFP8 测试仅对 gfx946 开放。没有将测试结果复制到 gfx948 或深算四号的任何型号。',
        'h-946-mx8',
        'h-isa-features',
      ),
    ],
  },
]

export function buildTargets(devices: Device[]): CompileTarget[] {
  return profiles.map((p) => ({
    ...p,
    vendor: '海光',
    updated: sourceDefaults.checked,
    mappings: devices.flatMap((d) => {
      if (d.vendor !== '海光') return []
      const binding = hygonTargetFor(d.id)
      return binding?.target === p.id ? [{ device: d.id, refs: [...binding.refs] }] : []
    }),
  }))
}
