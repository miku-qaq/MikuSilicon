import type { Change, Device, Source } from '../model'
import { cap, fact, refs, src } from './vendors-shared'

const checked = '2026-12-29'
const report = 'h-k100-huaxi'
const cluster = 'h-k100-64-cluster'
const software = 'DTK 25.04 · vLLM 0.8.5.post1'

export const largeSources: Source[] = [
  {
    ...src(
      report,
      '华西证券研究所',
      'Deepseek：国产AI应用的“诺曼底时刻”',
      'https://su.okmg.cn/wp-content/uploads/2025/02/20250225071540560.pdf#page=17',
      '2025-02-03',
      '封面及第 17 页右下表 · 海光深算二号参数',
      '表格分列 K100 与 K100_AI，两列显存均标 64 GB。仅用于追溯代际与具名配置，未据此确定首发日、实机部署或计算峰值。',
      '行业研究报告',
    ),
    checked,
  },
  {
    ...src(
      cluster,
      'Ntimesp',
      'DCU K100 双卡 vLLM 推理性能瓶颈分析',
      'https://github.com/Ntimesp/dcu-vllm-cluster/blob/d6bdca1bd7914610403c8fc38b5566eef007b02e/docs/performance.md#L1-L103',
      'd6bdca1 · 2026-04-14（UTC）',
      '第 1–66 行环境与命令、第 76–96 行 rocm-bandwidth-test 与 NUMA 拓扑',
      '作者记录了两张 K100，每卡 64 GB，目标 gfx926。单卡与双卡命令均指定 float16。测试在 4 月 3–4 日进行，文档于 4 月 14 日提交。',
      '社区部署记录',
    ),
    checked,
  },
]

export const k100large: Device = {
  id: 'k100-64',
  vendor: '海光',
  family: '深算 DCU',
  name: 'DCU K100',
  variant: '64 GB · 社区配置',
  aliases: ['海光 K100 64G', 'Hygon K100 64GB', '深算二号 K100 64 GB'],
  arch: 'dcu-gen2',
  role: '高密度推理',
  uses: ['推理'],
  status: '已部署',
  modelDocumentedBy: '2024-06-06',
  documentedBy: '2025-02-03',
  summary:
    '社区推理实验报告两张 K100，每张 64 GB。报告中的 gfx926 与海光 XLA 的 K100 目标相符。相同容量的 K100-AI 对应 gfx928，单独列出。',
  memory: 64,
  specs: [
    fact(
      '代际依据',
      '中科院高能所将 K100 列在深算二号下。华西证券的深算二号参数表分别列出 K100 和 K100_AI，两列均为 64 GB。',
      'ihep',
      report,
    ),
    fact('型号记录', '北航 2024 年 6 月的采购清单列出 K100，未注明容量。', 'h-k100-buaa'),
  ],
  storage: [
    fact(
      '社区带宽实测',
      '2026-04-04 BIOS 优化后，rocm-bandwidth-test 列出 GPU0 / GPU1 卡内单向 364 / 379 GB/s。仅适用于这两张 64 GB 卡，理论带宽待核。',
      cluster,
    ),
    fact('显存记录', '实验作者标注每卡 64 GB HBM2。显存类型缺少独立佐证，暂不列为已核实规格。', cluster),
    fact('同名配置', '上海大学也列出 K100 64 GB，未注明编译目标，仅凭该名称无法排除 K100-AI。', 'h-shu'),
  ],
  network: [
    fact(
      '跨插槽实测',
      '双卡分别靠近 NUMA 2 和 5，距离 68。GPU0 → GPU1 为 5.24 GB/s，反向 5.34 GB/s。双向测试另报 10.28 GB/s，不能相加替代。此结果不代表板卡互联上限。',
      cluster,
    ),
  ],
  software: [fact('推理环境', software + '，驱动 6.3.15-V1.0.1。', cluster)],
  research: [
    fact(
      '社区测试',
      '作者于 2026 年 4 月 3–4 日测试 Qwen2.5-7B-Instruct。文档于 4 月 14 日提交（UTC），未附原始设备识别日志。',
      cluster,
    ),
  ],
  peaks: [],
  support: [
    cap(
      'fp16',
      'conditional',
      'Qwen2.5-7B-Instruct 的单卡推理和双卡流水线并行均指定 float16。复现命令未说明硬件指令与累加精度。',
      [cluster],
      { operation: '模型推理', software, input: 'FP16' },
    ),
  ],
  refs: refs(report, cluster, 'h-xla', 'dcu-products', 'dcu-guide', 'ihep', 'h-k100-buaa', 'h-shu'),
  evidence: {
    name: refs('dcu-products', cluster),
    family: refs('dcu-line', 'ipo'),
    arch: refs('ihep', report),
    status: refs(cluster),
    memory: refs(report, cluster),
    modelDocumentedBy: refs('h-k100-buaa'),
    documentedBy: refs(report),
  },
  updated: checked,
}

export const largeHistory: Change[] = [
  {
    id: k100large.id,
    date: checked,
    before: 'K100 64 GB 仅有未注明编译目标的平台记录',
    after: '按社区的 gfx926 部署资料独立收录 K100 64 GB，补充 FP16 推理用例',
    reason:
      '2025 年的报告分列两个型号，2026 年的社区记录补充 gfx926，可与 gfx928 的 K100-AI 区分。保留 K100 32 GB 论文配置。',
    refs: refs(report, cluster, 'h-xla', 'h-shu', 'h-k100-hosfem-v1'),
  },
]
