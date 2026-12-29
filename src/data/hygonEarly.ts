import type { Device, Source } from '../model'
import { cap, fact, refs, src } from './vendors-shared'

const checked = '2026-12-29'

export const earlySources: Source[] = [
  src(
    'h-z100-cugb',
    '中国地质大学（北京）信息网络与数据中心',
    '关于上线试运行校级高性能计算平台的通知',
    'https://nic.cugb.edu.cn/fwzn/gxnjspt/ptzy/',
    '2023-09-01',
    '二、平台简介 · 关键配置',
    '列出 8 张 HYGON DCU Z100 32GB。仅核对型号和单卡容量，未披露显存代际或硬件首发日。',
    '平台部署资料',
  ),
  src(
    'h-zl-atmos',
    'Yuze Sun 等',
    'Deploying Atmospheric and Oceanic AI Models on Chinese Hardware and Framework: Migration Strategies, Performance Optimization and Analysis',
    'https://arxiv.org/pdf/2510.17852v1#page=4',
    'arXiv:2510.17852v1 · 2025-10-14',
    '第 3–4 页 · 实验环境与表 1 Hardware Configuration',
    '正文写明实验涉及 Z100L 16 GB 与 32 GB。表 1 仅列 32 GB 的计算规格和带宽。论文公开时间不能确定厂商首发日。',
    '原始论文',
  ),
  src(
    'h-zl-shaanxi',
    '陕西省水旱灾害防御中心',
    '政府采购项目采购需求',
    'https://www.ccgp-shaanxi.gov.cn/gpx-bid-file/ZF_JGBM_000003/610001/2024/5/16/8a69c8b08e467aac018f7f080b7b2291/gpx-template/8a69c7159047f00f019077d7357573da.pdf#page=54',
    '2024-05-16 编制',
    '封面及第 54 页表 3.3 · 主要设备参数表第 2 项',
    '采购需求列有 HG DCU Z100L-E4x16 32GB。按文档编制月份记录型号，未据此推定交付、实际配置或上海大学部署时间。',
    '采购需求',
  ),
  src(
    'h-k100-hosfem-v1',
    'Zijian Cao 等',
    'Towards a Higher Roofline for Matrix-Vector Multiplication in Matrix-Free HOSFEM',
    'https://arxiv.org/pdf/2504.07042v1#page=8',
    'arXiv:2504.07042v1 · 2025-04-09',
    '第 8 页 §5.1 表 5 · Experimental hardware configuration',
    '首版论文已列出 K100 32 GB 配置。显存类型与功耗另据第三版，投稿日不代表设备首发日。',
    '原始论文',
  ),
  src(
    'h-z100-paddle',
    '百度智能云',
    '飞桨与海光人工智能加速卡 DCU 系列完成互证',
    'https://cloud.baidu.com/support/news?action=detail&id=2619',
    '2021-10-11',
    '飞桨框架 ROCm 版安装说明及测试环境说明',
    '飞桨和海光的联合测试明确使用 DCU-Z100。公告时间只用于确认当时已有该型号。',
    '框架适配公告',
  ),
  src(
    'h-z100-opt',
    'Jie Kong 等',
    'Opt-GPTQ: An Optimized GPTQ Combining Sparse Attention and Quantization Techniques',
    'https://arxiv.org/pdf/2505.02351v2#page=4',
    'arXiv:2505.02351v2 · 2025-07-10',
    '第 4 页 §IV.A Experimental Environment',
    '作者的 Z100 实验平台配备 3840 个计算核心和 32 GB HBM2。量化模型名称不能证明底层执行精度。',
    '原始论文',
  ),
  src(
    'h-zl-dtk',
    '光合开发者社区',
    '解决 Z100L & K100 上使用 vLLM 进行推理出错问题',
    'https://forum.sourcefind.cn/thread/515',
    '2024-06-21',
    '主帖 · 解决方案与镜像版本',
    '列出 Z100L 和 K100 适用的 FlashAttention 安装包。仅用作型号和软件环境记录。',
    '社区技术帖',
  ),
  src(
    'h-shu',
    '上海大学',
    '自强 5000 超级计算平台 · 计算资源',
    'https://hpc5000.shu.edu.cn/visualization',
    '2026-12 页面',
    'GPU 计算节点类型 8、9 · 型号与显存',
    '分别列出 Z100L 32 GB 和 K100 64 GB。后者缺少完整型号，无法判断是否为 K100-AI。',
    '平台部署资料',
  ),
  src(
    'h-k100-buaa',
    '北京航空航天大学招标采购中心',
    '法学院海光 K100 GPU 采购比价结果公示',
    'https://zbcg.buaa.edu.cn/info/1048/52046.htm',
    '2024-06-06',
    '追踪号 202406050012 · 采购清单第 1 项',
    '采购清单列出 3 张海光 K100。未列显存容量和交付日。',
    '采购公告',
  ),
  src(
    'h-k100-hosfem',
    'Zijian Cao 等',
    'Towards a Higher Roofline for Matrix-Vector Multiplication in Matrix-Free HOSFEM',
    'https://arxiv.org/pdf/2504.07042v3#page=28',
    'arXiv:2504.07042v3 · 2025-11-03',
    'PDF 第 28–29 页 §5.1、表 4',
    '四卡服务器中单张 K100 的硬件配置与计算规格。表 4 分列理论带宽与论文实测带宽。',
    '原始论文',
  ),
  src(
    'h-kai-nuaa',
    '南京航空航天大学',
    '关于高性能智算融合平台正式上线的通知',
    'https://hpc.nuaa.edu.cn/2026/0128/c11757a392914/page.htm',
    '2026-01-22',
    '平台简介 · 牧星集群 k100 分区',
    '分区名为 k100，设备一栏明确标注 Hygon K100_AI、64 GB 和 FP16 196 TFLOPS。',
    '平台部署资料',
  ),
  src(
    'h-kai-ctyun',
    '天翼云',
    '海光计算加速型云主机',
    'https://www.ctyun.cn/document/10029787/11102130',
    '2026-12-10',
    'PKH1 型云主机 · 规格特点',
    'K100-AI 单卡 64 GB，显存带宽 896 GB/s，FP16 196 TFLOPS。未列显存代际与 PCIe 版本。',
    '云平台规格',
  ),
].map((source) => ({ ...source, checked }))

// The dated records identify models. Capacities below refer to specific deployments.
export function enrichEarly(d: Device): Device {
  switch (d.id) {
    case 'z100':
      return {
        ...d,
        variant: '32 GB · Opt-GPTQ 配置',
        uses: ['训练', '推理'],
        summary:
          '2021 年 10 月，飞桨与海光已在 Z100 上验证训练和推理。这里列出 Opt-GPTQ 论文所用的 32 GB HBM2 配置，8100 系列的带宽和功耗上限不能直接套用。',
        memory: 32,
        memoryType: 'HBM2',
        compute: [fact('计算核心', 'Opt-GPTQ 作者列出 3840 个计算核心。', 'h-z100-opt')],
        software: [
          ...d.software,
          fact('飞桨联合测试', 'CentOS 7.6、ROCm 4.0.1、PaddlePaddle 2.1.0。', 'h-z100-paddle'),
        ],
        research: [
          ...(d.research ?? []),
          fact(
            'Opt-GPTQ',
            '作者以 vLLM 为基线比较多种 GPTQ 模型的推理延迟和吞吐量，未说明量化权重对应的矩阵指令。',
            'h-z100-opt',
          ),
        ],
        refs: [...d.refs, ...refs('h-z100-paddle', 'h-z100-cugb', 'h-z100-opt')],
        evidence: {
          ...d.evidence,
          memory: refs('h-z100-opt', 'h-z100-cugb'),
          memoryType: refs('h-z100-opt'),
        },
      }
    case 'z100l':
      return {
        ...d,
        variant: '32 GB · 实验与平台配置',
        bandwidth: 1024,
        compute: [
          ...(d.compute ?? []),
          fact(
            '论文计算规格',
            '表 1 列出 FP16 24.5 TFLOPS、FP32 12.2 TFLOPS，未说明指令和累加类型。',
            'h-zl-atmos',
          ),
        ],
        uses: ['推理', '训练'],
        support: [
          ...d.support,
          cap(
            'fp32',
            'conditional',
            '实验论文表 1 列出 32 GB Z100L 的 FP32 规格，未区分向量和矩阵路径。',
            ['h-zl-atmos'],
            { operation: '论文所列计算规格' },
          ),
          cap(
            'fp16',
            'conditional',
            'ChatGLM-6B 微调项目在单节点八张 Z100L 32 GB 的环境中启用 FP16。仅确认该项目的训练配置。',
            ['h-zl-glm', 'h-zl-glm-half'],
            { software: 'DeepSpeed-Chat · 3c4cfea', operation: '模型微调', input: 'FP16' },
          ),
        ],
        summary:
          '大气与海洋模型迁移论文和上海大学自强 5000 平台均列出单卡 32 GB 的 Z100L。社区四卡推理实验的精度说明仅适用于该实验的软件版本和实现。',
        memory: 32,
        storage: [
          fact(
            '早期记录',
            '2023 年 6 月的训练脚本已注明 Z100L 32 GB。2024 年 12 月的报告另有同容量的旧版表格。',
            'h-zl-glm',
            'h-zl-talk',
          ),
          fact(
            '论文配置',
            '2025 年 10 月的实验论文表 1 列出 Z100L 32 GB，带宽 1024 GB/s。正文还提及 16 GB，表中规格仅适用于 32 GB 配置。',
            'h-zl-atmos',
          ),
          fact(
            '节点配置',
            '上海大学列出 5 个 Z100L 节点，每节点 8 卡，单卡 32 GB。页面未注明部署时间。',
            'h-shu',
          ),
          fact(
            '采购要求',
            '陕西省 2024 年 5 月编制的采购需求已提及 Z100L 32 GB，无法据此确认实际交付。',
            'h-zl-shaanxi',
          ),
        ],
        software: [
          ...d.software,
          fact(
            '早期适配记录',
            '2024 年 6 月的社区方案为 Z100L 和 K100 提供 FlashAttention 2.0.4 安装包，配套 DTK 24.04.1 和 PyTorch 2.1.0。',
            'h-zl-dtk',
          ),
        ],
        refs: [...d.refs, ...refs('h-shu', 'h-zl-atmos', 'h-zl-dtk', 'h-zl-shaanxi')],
        evidence: {
          ...d.evidence,
          memory: refs('h-shu', 'h-zl-atmos', 'h-zl-glm'),
          bandwidth: refs('h-zl-atmos'),
        },
      }
    case 'k100':
      return {
        ...d,
        variant: '32 GB · HOSFEM 配置',
        role: '通用并行计算',
        uses: ['科学计算', '推理'],
        summary:
          'HOSFEM 论文使用 32 GB GDDR6 的 K100 做科学计算。社区记录的 K100 64 GB 和编译目标不同的 K100-AI 分别建档。',
        memory: 32,
        memoryType: 'GDDR6',
        bandwidth: 768,
        bus: 'PCIe 4.0 ×16',
        power: 300,
        specs: [
          fact(
            '年份依据',
            '论文作者称 K100 于 2024 年发布，尚未核对到海光给出的单卡首发日。',
            'h-k100-hosfem',
          ),
          fact('板卡规格', '全高全长双槽，单卡 TDP 为 300 W。', 'h-k100-hosfem'),
          fact('型号记录', '北航在 2024 年 6 月的采购清单中列出 K100，未披露容量。', 'h-k100-buaa'),
        ],
        compute: [
          fact(
            '单卡计算规格',
            '120 个计算单元。论文列出 FP64 24.5、FP32 49、FP16 100 TFLOPS 和 INT8 200 TOPS，未逐项说明指令和累加类型。',
            'h-k100-hosfem',
          ),
        ],
        storage: [
          fact(
            '显存带宽',
            '表 4 的 K100 设备列为理论 768 GB/s、实测 520 GB/s（约 67.7%）。服务器装有 4 卡，两项均按设备列读取，不能转用到 64 GB 或 AI 版。',
            'h-k100-hosfem',
          ),
          fact(
            '同名配置',
            '上海大学的 64 GB 记录只写 K100。南航的 k100 分区则明确使用 K100_AI，不能仅凭简称合并两条资料。',
            'h-shu',
            'h-kai-nuaa',
          ),
        ],
        software: [
          ...d.software,
          fact('vLLM 推理', '光合社区列出适用于 K100 的 FlashAttention 2.0.4 安装包。', 'h-zl-dtk'),
        ],
        support: ['fp64', 'fp32', 'fp16', 'int8'].map((format) =>
          cap(
            format,
            'conditional',
            'HOSFEM 论文明确列出 K100 的 ' +
              format.toUpperCase() +
              ' 计算规格，未逐项给出矩阵指令和累加类型。',
            format === 'fp16' ? ['h-k100-hosfem', 'ihep'] : ['h-k100-hosfem'],
            { operation: '论文所列计算规格' },
          ),
        ),
        refs: [...d.refs, ...refs('h-k100-hosfem-v1', 'h-k100-hosfem', 'h-shu', 'h-zl-dtk', 'h-k100-buaa')],
        evidence: {
          ...d.evidence,
          memory: refs('h-k100-hosfem-v1', 'h-k100-hosfem'),
          memoryType: refs('h-k100-hosfem'),
          bandwidth: refs('h-k100-hosfem'),
          bus: refs('h-k100-hosfem'),
          power: refs('h-k100-hosfem'),
        },
      }
    case 'k100-ai':
      return {
        ...d,
        support: [
          ...d.support,
          cap(
            'bf16',
            'conditional',
            'JuZhou 1.0 的古诗文生图适配实验在 K100 AI 集群使用 BF16 混合精度。该结论限于适配阶段。',
            ['juzhou'],
            { operation: '模型微调', software: 'JuZhou 1.0 · PyTorch', input: 'BF16' },
          ),
        ],
        specs: [
          fact(
            '单卡配置',
            '南航 k100 分区和天翼云 PKH1 均列出 K100-AI 64 GB、FP16 196 TFLOPS。天翼云还列出 896 GB/s 显存带宽，与 JuZhou 表 2 一致。',
            'h-kai-nuaa',
            'h-kai-ctyun',
            'juzhou',
          ),
          fact('规格适用性', 'HBM3 和 PCIe 5.0 ×16 仅对应 JuZhou 论文中的实验设备。', 'juzhou'),
        ],
        refs: [...d.refs, ...refs('h-kai-nuaa', 'h-kai-ctyun')],
        evidence: {
          ...d.evidence,
          memory: [...(d.evidence?.memory ?? []), ...refs('h-kai-nuaa', 'h-kai-ctyun')],
          bandwidth: [...(d.evidence?.bandwidth ?? []), ...refs('h-kai-ctyun')],
        },
      }
    default:
      return d
  }
}

// The two Z100L sources agree on the small configuration. Table 1 only describes 32 GB.
export const z100l16: Device = {
  id: 'z100l-16',
  vendor: '海光',
  family: '深算 DCU',
  name: 'DCU Z100L',
  variant: '16 GB · 四卡部署配置',
  aliases: ['海光 Z100L 16G', 'Hygon Z100L 16GB', '深算一号 Z100L 16 GB'],
  arch: 'dcu-gen1',
  role: '通用并行计算',
  uses: ['推理'],
  status: '已部署',
  modelDocumentedBy: '2023-06-07',
  documentedBy: '2025-10-14',
  summary:
    '大气与海洋模型迁移论文提到两种显存容量。社区部署记录另列出四张 Z100L，每卡 16 GB，编译目标为 gfx906。',
  memory: 16,
  specs: [
    fact('代际依据', '部署者将 Z100L 列在深算一号下，编译目标为 gfx906。', 'h-zl-nodes'),
    fact('型号记录', '2023 年的 ChatGLM 微调记录使用 32 GB 卡。16 GB 配置的公开记录单独计时。', 'h-zl-glm'),
  ],
  storage: [
    fact(
      '容量与带宽',
      '论文正文写明实验覆盖 16 GB 和 32 GB。表 1 只列出 32 GB 卡，16 GB 卡的显存类型和带宽仍待核实。',
      'h-zl-atmos',
    ),
  ],
  software: [
    fact('部署记录', '四卡集群记录列出 16 GB Z100L。32 GB 实验中的软件模拟路径需另行验证。', 'h-zl-nodes'),
  ],
  peaks: [],
  support: [],
  refs: refs('dcu-products', 'h-zl-atmos', 'h-zl-nodes', 'h-zl-glm'),
  evidence: {
    name: refs('dcu-products', 'h-zl-atmos'),
    family: refs('dcu-line', 'ipo'),
    arch: refs('h-zl-nodes'),
    status: refs('h-zl-nodes'),
    memory: refs('h-zl-atmos', 'h-zl-nodes'),
    modelDocumentedBy: refs('h-zl-glm'),
    documentedBy: refs('h-zl-atmos'),
  },
  updated: checked,
}
