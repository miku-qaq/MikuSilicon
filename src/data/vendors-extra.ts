import type { Device, Arch, Change } from '../model'
import { src, refs, fact, cap, peak, verified } from './vendors-shared'

const mate = 'https://github.com/MooreThreads/mate/blob/1039abeac4ba08098eb3650b567ad852dc446ada/'
const mateBuild = 'MATE 1039abe · 驱动 ≥ 3.3.5 · TorchMUSA ≥ 2.7'
const mateFA = ['mate', 'mate-fa']
const mateMoE = ['mate', 'mate-w4a8', 'torchada-mp31']
const cn = 'https://static.cninfo.com.cn/finalpage/'
const mtDocs = 'https://docs.mthreads.com/'
const cam = 'https://www.cambricon.com/index.php?a=lists&c=index&catid='
const reviewed = '2026-12-29'
export const extraSources = [
  {
    ...src(
      's5000-layer',
      '摩尔线程',
      '宇万智能与摩尔线程 · 国产物理智能计算栈实践',
      'https://developer.mthreads.com/news/124',
      '2026-12-16',
      '图 01、02 与 FP8 核心矩阵段',
      'S5000 单层 FP8 训练测量，分母为自身实测参考峰值。',
      '厂商联合实验',
    ),
    checked: reviewed,
  },
  {
    ...src(
      's5000-mp31',
      'MooreThreads/mate 贡献者',
      'MP31 kernel suite · PR #12',
      'https://github.com/MooreThreads/mate/pull/12',
      '2026-12-11 · MUSA 5.2.0',
      'Summary of Included Operator Families · fp8_gemm',
      '开放提案的 Mode A / B 配置，不代表 MATE 默认分发版本。',
      '未合入提案',
    ),
    checked: reviewed,
  },
  {
    ...src(
      'br100-launch',
      '壁仞科技',
      '壁仞科技发布首款通用 GPU 芯片，创全球算力新纪录',
      'https://csia-iccad.net.cn/mobile/632671-632672.html?id=15274&newsid=2878567',
      '2022-08-09',
      '发布会导语、OAM 模组壁砺 100',
      '壁仞科技提供的发布稿，列出 BR100 和壁砺 100 OAM 模组。显存规格由厂商技术报告单独确认。',
      '厂商新闻稿 · 行业协会转载',
    ),
    checked: reviewed,
  },
  {
    ...src(
      'br100-event',
      '新华网',
      '壁仞科技首款通用 GPU 芯片发布',
      'https://www3.xinhuanet.com/tech/20220809/da2dda7580054d96acffea6f18bf326d/c.html',
      '2022-08-09',
      '上海发布会、产品形态',
      '核对发布会日期、壁砺 100 OAM 与壁砺 104 PCIe 的区分。',
      '发布会报道',
    ),
    checked: reviewed,
  },
  {
    ...src(
      'mt-ipo-2025',
      '摩尔线程',
      '首次公开发行股票并在科创板上市招股说明书（申报稿）',
      'https://static.sse.com.cn/stock/disclosure/announcement/c/202506/002098_20250630_D74O.pdf#page=148',
      '2025-06-30',
      '第 148 页 AI 计算加速卡对照表',
      '将平湖架构 S5000 与 B200、H100、MI325X 并列。仅作为型号已公开的依据。',
      '公司披露',
    ),
    checked: reviewed,
  },
  {
    ...src(
      'mlu370-year',
      '寒武纪',
      '投资者关系活动记录表 · 思元 370 三款加速卡',
      cn + '2022-03-30/1212745235.PDF#page=6',
      '2022-03-30',
      '第 6 页问题八与第 7 页末尾的注释',
      '公司区分 2021 年推出的 S4、X4 和 2022 年 3 月推出的 X8',
      '公司披露',
    ),
    checked: reviewed,
  },
  {
    ...src(
      'mt-delivery',
      '摩尔线程',
      '摩尔线程智能科技（北京）股份有限公司 2025 年年度报告',
      cn + '2026-04-27/1225197717.PDF#page=20',
      '2025 年报 · 2026-04-27 披露',
      '第 20 页 80 GB 单卡规格、第 23 页夸娥集群部署记录',
      '年报记载了 80 GB 单卡和报告期内的集群部署，未列 80 GB 版的独立交付时间。',
      '公司披露',
    ),
    checked: reviewed,
  },
  src(
    'mate',
    '摩尔线程',
    'MATE · Requirements',
    mate + 'README.md',
    '1039abe · 2026-12-24',
    'Features、Requirements',
    'S5000、驱动和 TorchMUSA 最低版本',
    '厂商源代码文档',
  ),
  src(
    'mate-fa',
    '摩尔线程',
    'MATE · FlashAttention',
    mate + 'docs/flash_attention.md',
    '1039abe · 2026-12-24',
    'Dtype、Head-Dimension Alignment、TF32 on MP31、Notes',
    '前向输入、缩放因子形状与 TF32 编译约束',
    '厂商源代码文档',
  ),
  src(
    'mate-w4a8',
    '摩尔线程',
    'MATE · DeepGEMM 分组 W4A8 适配器',
    mate + 'wrappers/DeepGEMM/deep_gemm/utils/w4a8.py',
    '1039abe · 2026-12-24',
    '_prepare_m_grouped_w4a8_operands、_ceil_to_ue8m0_code',
    'E4M3FN、打包 E2M1 和按组生成的 UE8M0 缩放因子',
    '厂商源代码',
  ),
  src(
    'torchada-mp31',
    '摩尔线程',
    'torchada · MUSA 架构与算子兼容性',
    'https://github.com/MooreThreads/torchada/blob/2bbb8b76d939352e444a151c155cf678c342590b/README.md',
    '2bbb8b7',
    'Requirements、out_dtype、musa_arch.ARCHS',
    'S5000 对应 mp_31，FP32 输出及 FP4 原生路径的限制',
    '厂商源代码文档',
  ),
  src(
    'gcu-awq',
    '燧原科技',
    'vLLM-GCU · AWQ 权重重排',
    'https://github.com/EnflameTechnology/vllm-gcu/blob/76250756d39b23a40f7300f073cd9a83338bddd8/vllm_gcu/kernels/quantization/awq.py',
    'v0.11.0 · 7625075',
    'process_weights_after_loading',
    'AWQ 使用无符号 4 位权重及零点',
    '厂商源代码',
  ),
  src(
    'gcu-t2',
    '燧原科技',
    '首发第二代人工智能训练芯片邃思 2.0',
    'https://www.prnasia.com/story/324976-1.shtml',
    '2021-07-07',
    '产品组合、精度、存储与互联',
    'T20 与 T21 搭载的邃思 2.0。芯片最高配置不代表实际板卡。',
    '厂商新闻稿 · 美通社发布',
  ),
  src(
    'gcu-t20-test',
    '燧原科技',
    '云燧 T20 与飞桨完成 I 级兼容性测试',
    'https://www.enflame-tech.com/news/2023-03-16',
    '2023-03-16',
    '模型验证与兼容性范围',
    '仅限云燧 T20，未注明逐模型精度',
    '厂商测试',
  ),
  src(
    'gcu-i20',
    '燧原科技',
    '发布云端 AI 推理卡云燧 i20',
    'https://www.prnasia.com/story/344141-1.shtml',
    '2021-12-07',
    '云燧 i20 计算精度与存储带宽',
    '单卡发布规格与首发时间',
    '厂商新闻稿 · 美通社发布',
  ),
  src(
    'gcu-s60',
    '燧原科技',
    'vLLM-GCU · S60 推理系统',
    'https://github.com/EnflameTechnology/vllm-gcu/blob/76250756d39b23a40f7300f073cd9a83338bddd8/ReadMe.md',
    'v0.11.0 · 7625075 · 2026-07-07',
    '功能特性、编译安装、已支持量化方法及模型表（179–198 行）',
    'TopsRider i3x 3.6+，模型列表与算子路径需另核',
    '厂商源代码文档',
  ),
  src(
    'mlu370',
    '寒武纪',
    '思元 370 系列',
    cam + '360&m=content',
    'MLU370 · 2026-12 页面',
    '张量浮点运算单元、对比测试环境',
    '张量引擎支持范围与 X4 软件环境',
  ),
  {
    ...src(
      'mlu370-s',
      '寒武纪',
      'MLU370-S4/S8 智能加速卡',
      cam + '365&m=content',
      '2026-12 页面',
      '产品规格 · 板卡型号、内存、功耗及峰值',
      'S4 与 S8 合并列示，未分别标出容量。仅用于同架构下推理卡的规格说明。',
    ),
    checked: reviewed,
  },
  src(
    'mlu370-x4',
    '寒武纪',
    'MLU370-X4 智能加速卡',
    cam + '371&m=content',
    'MLU370-X4 · 2026-12 页面',
    '产品参数',
    'X4 单槽板卡',
  ),
  src(
    'mlu370-x8',
    '寒武纪',
    'MLU370-X8 智能加速卡',
    'https://cambricon.com/index.php?a=lists&c=index&catid=406&m=content',
    'MLU370-X8 · 2026-12 页面',
    '产品参数',
    'X8 双槽板卡，MLU-Link 双向合计',
  ),
  src(
    'mlu370-launch',
    '寒武纪',
    '寒武纪发布新款 AI 训练卡 MLU370-X8',
    'https://www.cambricon.com/index.php?a=show&c=index&catid=127&id=48&m=content',
    '2022-03-21',
    '硬件配置、桥接卡拓扑、软件及测试说明',
    'X8 与配套多卡节点',
  ),
  src(
    'br100',
    '壁仞科技',
    'BIREN BR100 · A High-Performance Data Center GPU',
    'https://www.hc34.hotchips.org/assets/program/conference/day1/GPU%20HPC/HC2022.BirenTech.MikeHong.LingjieXu.v01.pdf',
    'Hot Chips 34 · 2022',
    'p.3、SPC、T-core、TF32+、BIRENSUPA',
    'BR100 OAM 与芯粒架构，区分 BR104',
    '厂商会议报告',
  ),
  src(
    'br2',
    '壁仞科技',
    'WAIC 2026 · NPO 光互连、分布式解耦架构与 1024 卡超节点',
    'https://www.birentech.com/news/odug5ugc29npl8m6slum8d9k/',
    '2026-08-03',
    '芯片、互联与系统',
    'BR2xx 系列与超节点方案',
  ),
  {
    ...src(
      'enflame',
      '燧原科技',
      '首次公开发行股票并在科创板上市招股说明书',
      cn + '2026-09-08/1225552227.PDF',
      '2026-09-08',
      'PDF 第 139–141 页产品与系统表、第 146 页产品演进图、第五节 pp.156–157 架构、第 171 页规格比较表',
      '邃思与云燧产品表、GCU-CARA 架构、GCU-CARE 计算单元、驭算与系统部署',
      '公司披露',
    ),
    checked: reviewed,
  },
  {
    ...src(
      'enflame-register',
      '燧原科技',
      '首次公开发行股票并在科创板上市招股说明书（注册稿）',
      'https://static.sse.com.cn/stock/disclosure/announcement/c/202606/002175_20260618_55YX.pdf#page=136',
      '2026-06-18',
      'PDF 第 28 页交付风险、第 136–137 页板卡与系统表、第 143 页产品演进图、第 168 页规格比较表',
      '板卡功耗、单机柜配置、S60 与 L600 发布年份。存储容量按整机柜披露。',
      '公司披露',
    ),
    checked: reviewed,
  },
  {
    ...src(
      'l600',
      '燧原科技',
      '首次公开发行股票科创板上市公告书',
      cn + '2026-09-10/1225556294.PDF',
      '2026-09-10',
      '第 8 页 · 产品交付风险',
      'L600 回片和大规模量产交付情况',
      '公司披露',
    ),
    checked: reviewed,
  },
  src(
    'mt-date',
    '摩尔线程',
    '公司介绍',
    'https://www.mthreads.com/aboutus',
    '2026-12 页面',
    '发展历程 · 2023 年 9 月',
    '曲院与 MTT S4000 的发布月份',
  ),
  src(
    'mt-driver',
    '摩尔线程',
    'Linux 服务器驱动 · 产品介绍',
    mtDocs + 'driver-linux-server/driver-linux-server-doc-online/MTT_S5000/introduction/',
    '服务器驱动在线版 · 2026-12',
    'MTT S5000 / MTT S4000',
    'MUSA 代次、应用领域、框架与散热',
    '开发者文档',
  ),
  src(
    's4000',
    '摩尔线程',
    'MTT S4000 产品规格书',
    mtDocs + 's4000/s4000-doc-online/product_specifications/',
    'QY102AA-800 · 2026-12 页面',
    '产品规格表',
    '核心频率、向量与张量峰值、显存、MTLink、功耗',
    '数据手册',
  ),
  src(
    's4000-intro',
    '摩尔线程',
    'MTT S4000 产品介绍',
    mtDocs + 's4000/s4000-doc-online/introduction/',
    'MTT S4000 · 2026-12 页面',
    '全新升级的曲院架构',
    '第三代 MUSA 核心和 Tensor 核心',
  ),
  src(
    's5000',
    '摩尔线程',
    'MTT S5000 训推一体全功能 GPU 智算卡',
    'https://www.mthreads.com/product/S5000',
    'PH100 · 2026-12 页面',
    '全精度算力与 MUSA 平台',
    '平湖架构、应用与计算范围',
  ),
  src(
    'mt-report',
    '摩尔线程',
    '2025 年年度报告摘要',
    'https://mt-website-prod.mthreads.com/uploaded/investor/' +
      encodeURIComponent('摩尔线程2025年年度报告摘要') +
      '.pdf',
    '2025 年报摘要',
    '公司所处的行业地位分析及其变化情况',
    'S5000 容量、带宽及商业部署，未指定稠密峰值的格式',
    '公司披露',
  ),
  src(
    's5000-bridge',
    '摩尔线程',
    '使用 Megatron Bridge 执行多模态训练',
    mtDocs + 'training-suite/version-2.2.0/training-frameworks/MegatronBridge/introduction/',
    'TrainingSuite 2.2.0',
    '验证环境、模型支持及限制',
    '八卡 80 GB S5000 路径与验证步数',
    '开发者文档',
  ),
  src(
    's5000-vllm',
    '摩尔线程',
    'S5000 支持模型及平台',
    mtDocs + 'vllm-musa/vllm-musa-doc-online/S5000/compability/',
    'vLLM-MUSA 0.28.0',
    '支持模型 · Qwen、Qwen-VL',
    '约 4K 输入、1K 输出和有界并发的服务配方',
    '开发者文档',
  ),
]

const mlu: Device[] = [false, true].map((dual) => {
  const id = dual ? 'mlu370-x8' : 'mlu370-x4'
  return {
    id,
    vendor: '寒武纪',
    family: '思元 370',
    name: id.toUpperCase(),
    aliases: ['Cambricon ' + id.toUpperCase()],
    variant: dual ? '双芯 · 双槽' : '单槽',
    arch: 'mluarch03',
    chip: '思元 370',
    role: '云端智能加速卡',
    uses: ['训练', '推理'],
    status: '已发布',
    date: dual ? '2022-03-21' : '2021',
    released: dual ? '2022-03-21' : '2021',
    updated: reviewed,
    summary: dual
      ? '两颗思元 370 共四个芯粒。与 X4 相比，设备内存容量和带宽均翻倍。厂商分别为两款卡列出相同浮点及整数标称峰值。'
      : '面向训练和推理的 150 W 单槽加速卡。与双芯 X8 相比，设备内存更小，额外卡间接口需单独核实。',
    memory: dual ? 48 : 24,
    memoryType: 'LPDDR5',
    bandwidth: dual ? 614.4 : 307.2,
    power: dual ? 250 : 150,
    bus: 'PCIe 4.0 ×16',
    specs: [fact('工艺与散热', '7 nm，全高全长、被动散热。功耗列采用最大热功耗。', id)],
    compute: [
      fact('浮点峰值', 'FP32 24 TFLOP/s，FP16 和 BF16 均为 96 TFLOP/s。', id),
      fact('整数峰值', 'INT8 256 TOPS，INT16 128 TOPS。另列 INT4 计算支持。', id),
    ],
    ...(dual
      ? {
          link: 'MLU-Link · 4 端口',
          duplexGBs: 200,
          network: [
            fact(
              '互联范围',
              '产品表列 4 端口、16 Lanes、50 Gbps。双向 200 GB/s 为单卡聚合，不能再乘端口数。桥接卡可组成四卡八芯片全互联。',
              'mlu370-x8',
              'mlu370-launch',
            ),
          ],
          research: [
            fact(
              '发布测试',
              '厂商在八卡节点测试 YOLOv3、Transformer、BERT 和 ResNet101。缺少逐项统一条件时不计算跨卡加速比。',
              'mlu370-launch',
            ),
          ],
        }
      : {}),
    software: dual
      ? [
          fact(
            'MLU370 SDK 1.2.0',
            '发布时测试使用 NF5468M5 平台，CNCL 在多卡系统提供通信支持。',
            'mlu370-launch',
          ),
        ]
      : [fact('MagicMind 0.6', '厂商 X4 对照实验使用 NF5468M6 平台。', 'mlu370')],
    notes: [
      fact(
        '峰值比较',
        '板卡页未细分累加器、通用与矩阵峰值的计数条件。跨芯片配置不按芯片数外推。',
        'mlu370-x4',
        'mlu370-x8',
      ),
    ],
    support: [
      ...['fp32', 'fp16', 'bf16'].map((f) =>
        cap(
          f,
          'matrix',
          '板卡规格与思元 370 系列张量浮点单元清单一致。未列出具体指令、累加及输出类型。',
          [id, 'mlu370'],
          { operation: '张量浮点运算', input: f.toUpperCase() + '（张量单元支持类型，组合未列）' },
        ),
      ),
      ...['int8', 'int4'].map((f) =>
        cap(f, 'conditional', '产品页列为计算精度。矩阵输入组合及可用算子要按 SDK 和模型核实。', [id]),
      ),
    ],
    peaks: [],
    refs: refs('mlu370', 'mlu370-x4', 'mlu370-x8', dual ? 'mlu370-launch' : 'mlu370-year'),
    evidence: {
      memory: refs(id),
      memoryType: refs(id),
      chip: refs(id),
      bus: refs(id),
      status: refs(dual ? 'mlu370-launch' : 'mlu370-year'),
      ...(dual ? { link: refs(id), duplexGBs: refs(id) } : {}),
      power: refs(id),
      bandwidth: refs(id),
      date: refs(dual ? 'mlu370-launch' : 'mlu370-year'),
      released: refs(dual ? 'mlu370-launch' : 'mlu370-year'),
    },
  }
})

const br: Device[] = [
  {
    vendor: '壁仞',
    family: 'BR100 系列',
    id: 'br100',
    name: 'BR100',
    aliases: ['Biren BR100', '壁砺100'],
    variant: 'OAM · 64 GB',
    chip: 'BR100',
    arch: 'biren-br100',
    role: '数据中心 GPU',
    uses: ['训练', '推理'],
    status: '已发布',
    date: '2022-08-09',
    released: '2022-08-09',
    documentedBy: '2022-08',
    updated: reviewed,
    evidence: {
      date: refs('br100-launch', 'br100-event'),
      released: refs('br100-launch', 'br100-event'),
      documentedBy: refs('br100'),
      memory: refs('br100'),
      memoryType: refs('br100'),
      power: refs('br100'),
      chip: refs('br100'),
      bus: refs('br100'),
      link: refs('br100'),
      status: refs('br100-launch', 'br100-event'),
    },
    summary:
      'BR100 将向量计算交给 V-core，张量计算交给 T-core。TF32+ 保留 15 个显式尾数位，在比较矩阵算力时应单列。',
    memory: 64,
    memoryType: 'HBM2E',
    power: 550,
    bus: 'PCIe 5.0 ×16 · CXL',
    link: '8 × BLink',
    specs: [fact('制程与规模', '7 nm，合计 1,074 mm²、770 亿晶体管。OAM 最大 TDP 550 W。', 'br100')],
    compute: [
      fact(
        '公开峰值',
        'BF16 1,024、TF32+ 512、FP32 256 TFLOP/s。INT8 2,048 TOPS。规格总表没有完整区分执行路径及累加器。',
        'br100',
      ),
    ],
    storage: [fact('SPC 本地缓存', '每个 SPC 有最多 8 MB L2 / Scratchpad。', 'br100')],
    network: [
      fact('芯粒互联', 'D2D 带宽 896 GB/s。资料另列外部 I/O 总带宽 2.3 TB/s，不写入显存带宽。', 'br100'),
    ],
    software: [
      fact(
        'BIRENSUPA',
        '厂商披露编程模型、编译器与开发库。声明为 FP32 的张量库调用需检查是否启用了 TF32+。',
        'br100',
      ),
    ],
    peaks: [],
    support: [
      ...['bf16', 'fp32', 'int8', 'int4'].map((f) =>
        cap(
          f,
          'matrix',
          f === 'bf16'
            ? 'T-core 列出 BF16 的 8×8×dp8 三维 MMA。规格表的 1024 TFLOP/s 未注明稀疏性及累加类型。'
            : 'T-core 张量格式清单明确列出。具体指令编码与累加、写回组合待核。',
          ['br100'],
          { operation: 'T-core 张量运算', ...(f === 'bf16' ? { layout: '8 × 8 × dp8', input: 'BF16' } : {}) },
        ),
      ),
      ...['fp32', 'fp16'].map((f) =>
        cap(f, 'native', 'V-core 的向量计算类型。', ['br100'], { operation: 'V-core 向量运算' }),
      ),
      cap('tf32', 'unknown', '此卡披露的 TF32+ 为 E8M15，常见 TF32 为 E8M10，不能据此确认硬件提供后者。', [
        'br100',
      ]),
    ],
    refs: refs('br100', 'br100-launch', 'br100-event'),
  },
  {
    vendor: '壁仞',
    family: 'BR2xx 系列',
    id: 'br2xx',
    updated: reviewed,
    documentedBy: '2026-07-18',
    evidence: { documentedBy: refs('br2'), link: refs('br2'), status: refs('br2') },
    name: 'BR2xx',
    aliases: ['Biren BR2xx'],
    variant: '系列披露',
    arch: 'biren-br2xx',
    role: '超节点 GPU',
    uses: ['训练', '推理'],
    status: '已公布',
    summary:
      '壁仞在 2026 年 7 月 18 日的 WAIC 演讲中介绍使用 BR2xx GPU 的超节点方案，披露 FP8、FP4 与芯粒设计。具体编码、单卡参数及量产情况需另行确认。',
    link: 'BLink 2.0',
    network: [
      fact(
        '扩展规模',
        '电互联方案有 16 卡服务器与 128 卡整机柜两种，NPO 光互联方案为 1024 卡分布式超节点。卡数表示系统规模。',
        'br2',
      ),
    ],
    software: [fact('SUPACODE', '厂商将模型适配和集群运维纳入该工具。具体框架和算子支持待核。', 'br2')],
    peaks: [],
    support: ['e4m3fn', 'e5m2', 'e2m1', 'mxfp4', 'nvfp4'].map((f) =>
      cap(f, 'unknown', '厂商只公布 FP8 / FP4 大类，未给出该元素编码或缩放方案的指令依据。', ['br2']),
    ),
    refs: refs('br2'),
  },
]

const gcu = '燧原'
const seriesPower: Record<string, number> = { '云燧 T2x': 300, '云燧 i2x': 150 }
const podSpecs: Record<string, [string, number, number, string]> = {
  'yunsui-t20': ['P2010', 32, 1, '2 × 200 Gb/s，风冷，PUE ≤ 1.25'],
  'yunsui-t21': ['P2000-L', 64, 2, '2 × 200 Gb/s，液冷，PUE ≤ 1.10'],
  'yunsui-i20': ['P2110', 64, 1, '2 × 25 Gb/s，风冷，PUE ≤ 1.25'],
  'enflame-s60': ['P3110', 32, 1.5, '8 × 25 Gb/s，风冷，PUE ≤ 1.30'],
}
const enflame: Device[] = [
  {
    id: 'yunsui-t20',
    name: '云燧 T20',
    variant: '风冷 · P2010 部署',
    date: '2021-07-07',
    family: '云燧 T2x',
    arch: 'gcu-2',
    chip: '邃思 2.0',
    role: '云端训练卡',
    uses: ['训练'],
    summary: '云燧 T2x 训练系列。招股书列出使用 32 张 T20 的风冷 P2010 系统，未单列这款卡的显存容量和功耗。',
  },
  {
    id: 'yunsui-t21',
    name: '云燧 T21',
    variant: '液冷 · P2000-L 部署',
    date: '2021-07-07',
    family: '云燧 T2x',
    arch: 'gcu-2',
    chip: '邃思 2.0',
    role: '云端训练卡',
    uses: ['训练'],
    summary: '云燧 T2x 训练系列。P2000-L 采用 64 张 T21 和液冷方案。T21 在发布稿中明确列为 OAM 模组。',
  },
  {
    id: 'yunsui-i20',
    name: '云燧 i20',
    variant: '风冷 · P2110 部署',
    date: '2021-12-07',
    memoryType: 'HBM2E',
    bandwidth: 819,
    family: '云燧 i2x',
    arch: 'gcu-25',
    chip: '邃思 2.5',
    bus: 'PCIe',
    role: '云端推理卡',
    uses: ['推理'],
    summary: '基于邃思 2.5 的云端推理卡。P2110 采用 64 张 i20 和风冷方案。',
  },
  {
    id: 'enflame-s60',
    name: '燧原 S60',
    variant: 'PCIe · 风冷',
    family: '燧原 S 系列',
    arch: 'gcu-3',
    chip: '邃思 320',
    date: '2024',
    power: 300,
    bus: 'PCIe',
    role: '云端推理卡',
    uses: ['推理'],
    summary:
      '基于邃思 320 的第三代推理卡，P3110 采用 32 卡风冷方案。公开参数比较表未列出单卡显存与算力数值。',
  },
  {
    id: 'enflame-l600',
    name: '燧原 L600',
    variant: 'OAM · 700 W',
    family: '燧原 L 系列',
    arch: 'gcu-4',
    chip: '邃思 400',
    date: '2025',
    power: 700,
    role: '云端训推模组',
    uses: ['训练', '推理'],
    summary: '基于第四代邃思 400 的训推一体模组，支持 FP8。上市公告书披露已回片，当时尚未大规模量产交付。',
  },
].map((d) => {
  const l600 = d.id === 'enflame-l600'
  const t2 = d.family === '云燧 T2x'
  const i20 = d.id === 'yunsui-i20'
  const s60 = d.id === 'enflame-s60'
  const source = t2 ? 'gcu-t2' : i20 ? 'gcu-i20' : s60 ? 'gcu-s60' : 'l600'
  const pod = podSpecs[d.id]
  const familyWatts = seriesPower[d.family]
  return {
    ...d,
    updated: reviewed,
    vendor: gcu,
    released: d.date,
    status: '已发布',
    aliases: ['Enflame ' + d.name.split(' ')[1]],
    refs: refs('enflame', 'enflame-register', source),
    evidence: {
      ...(d.power !== undefined ? { power: refs('enflame', 'enflame-register') } : {}),
      date: t2 || i20 ? refs(source) : refs('enflame', 'enflame-register'),
      released: t2 || i20 ? refs(source) : refs('enflame', 'enflame-register'),
      ...(i20 ? { memoryType: refs(source), bandwidth: refs(source) } : {}),
      chip: t2 ? refs(source) : refs('enflame-register'),
      status: t2 || i20 ? refs(source) : refs('enflame-register'),
      ...(i20 || s60 ? { bus: refs('enflame-register') } : {}),
      ...(t2 || l600 ? { link: refs(t2 ? source : 'enflame-register') } : {}),
    },
    ...(pod
      ? {
          specs: [
            fact(
              '整机柜配置',
              `${pod[0]} 配置 ${pod[1]} 张${d.name}，整机柜存储容量为 ${pod[2]} TB。资料未列出单卡显存容量。`,
              'enflame-register',
              'enflame',
            ),
            fact(
              '机柜节点间互联',
              `${pod[0]} 的算力节点间互联为 ${pod[3]}。方向未注明，不折算为单卡双向带宽。`,
              'enflame-register',
            ),
            ...(familyWatts
              ? [
                  fact(
                    '系列功耗',
                    `招股书列出${d.family} 系列板卡功耗为 ${familyWatts} W，未单列${d.name} 的功耗。该数值不参与单卡功耗筛选或能效比较。`,
                    'enflame',
                    'enflame-register',
                  ),
                ]
              : []),
          ],
        }
      : {}),
    software: [
      fact(
        '驭算 TopsRider',
        '平台提供编译器、驱动、算子库与工具链。公司列出 PyTorch、Megatron-LM 和 DeepSpeed 适配，单卡支持范围依版本而定。',
        'enflame',
      ),
      ...(t2
        ? [
            fact(
              '集群训练',
              '发布方案把 Horovod 分布式训练与 GCU-LARE 互联结合。单卡版本及算子覆盖范围另查。',
              source,
            ),
          ]
        : []),
      ...(s60
        ? [
            fact(
              'W4A16 AWQ',
              'S60 可加载部分 AWQ 模型。AWQ 组长 64，激活允许 FP16 / BF16。该实现重排无符号 4 位权重并使用零点，不能据此确认有符号 INT4 运算。',
              source,
              'gcu-awq',
            ),
            fact(
              'vLLM-GCU 0.11.0',
              '要求 TopsRider i3x 3.6 或更新版。示例镜像基于 TR 3.7.107，启动时选择 GCU 设备。',
              source,
            ),
          ]
        : []),
    ],
    ...(d.id === 'yunsui-t20'
      ? {
          research: [
            fact(
              '飞桨 I 级兼容性',
              '厂商记录 ResNet50、DBNET、BERT 等五个模型通过验证，并支持多卡分布式训练。未按模型公开所用精度。',
              'gcu-t20-test',
            ),
          ],
        }
      : {}),
    ...(s60
      ? {
          research: [
            fact('Qwen2.5-32B', '燧原提供推理与性能测试示例。每个模型的量化类型需再查支持列表。', source),
          ],
        }
      : {}),
    ...(t2
      ? {
          link: 'GCU-LARE',
          compute: [
            fact(
              '芯片上限',
              '邃思 2.0 发布稿列 FP32 40 TFLOP/s、张量 TF32 160 TFLOP/s。这里保留芯片规格，未折算到具体板卡。',
              source,
            ),
          ],
          storage: [
            fact(
              '芯片存储',
              '四颗 HBM2E，高配最高 64 GB、1.8 TB/s。具体板卡的单卡容量另核。',
              source,
              'enflame',
            ),
          ],
          network: [
            fact('互联规格', '芯片发布时 GCU-LARE 标称双向 300 GB/s，部署时可用的链路数需另查。', source),
          ],
          notes: [
            fact(
              '发布与部署',
              '发布稿同时列明 T20 训练卡和 T21 OAM 模组。冷却方式对应招股书列出的特定系统。',
              source,
              'enflame',
            ),
          ],
        }
      : {}),
    ...(i20
      ? {
          compute: [
            fact(
              '发布峰值',
              'FP32 32 TFLOP/s，张量 TF32 128 TFLOP/s，INT8 256 TOPS。缺少累加器及稠密或稀疏说明，暂不纳入峰值排名。',
              source,
            ),
          ],
        }
      : {}),
    ...(l600
      ? {
          link: '单层最多 128 卡全互联',
          notes: [
            fact(
              '交付进展',
              '2026 年 6 月的注册稿和 9 月的上市公告书均披露已回片，当时尚未大规模量产交付。',
              'enflame-register',
              'l600',
            ),
          ],
          specs: [fact('散热', '可采用风冷或液冷方案。', 'enflame')],
          network: [
            fact(
              'ESL 平台',
              'ESL32 / 64 是基于 L600 和 RoCE 的机架级超节点。该系统规格不代表单卡带宽。',
              'enflame',
            ),
          ],
        }
      : {}),
    peaks: [],
    support: l600
      ? ['e4m3fn', 'e5m2', 'mxfp8'].map((f) =>
          cap(f, 'unknown', '产品表仅确认 FP8，未给出编码、缩放及指令细节。', [
            'enflame',
            'enflame-register',
          ]),
        )
      : s60
        ? [
            ...['e4m3fn', 'e5m2'].map((format) =>
              cap(
                format,
                'no',
                '该版本支持列表明确排除 FP8 量化，未细分编码。结论仅限本插件的 FP8 模型量化，不涉及芯片指令或其他框架。',
                [source],
                { operation: 'vLLM-GCU FP8 模型量化', software: 'vLLM-GCU 0.11.0 · 7625075' },
              ),
            ),
            ...['fp16', 'bf16', 'int8'].map((f) =>
              cap(
                f,
                'conditional',
                '厂商 vLLM-GCU 列出的推理路径。模型覆盖和量化限制见仓库列表，未确认底层执行指令。',
                [source],
                { operation: '模型推理', software: 'vLLM-GCU 0.11.0 · TopsRider i3x 3.6+' },
              ),
            ),
            cap(
              'int8',
              'store',
              '按模型另行配置 KV Cache，不能据此推定注意力乘法采用 INT8。',
              [source, 'gcu-awq'],
              { operation: 'KV Cache 存储', software: 'vLLM-GCU 0.11.0 · --kv-cache-dtype int8' },
            ),
            ...['fp16', 'bf16'].map((format) =>
              cap(
                format,
                'conditional',
                'AWQ 配置接受此激活类型，支持的具体模型以列表为准。',
                ['gcu-awq', source],
                {
                  operation: 'AWQ 激活',
                  input: format.toUpperCase() + ' 激活 × UINT4 权重',
                  scale: '权重组长 64，带零点',
                  software: 'AWQGCUConfig.get_supported_act_dtypes',
                },
              ),
            ),
          ]
        : ['fp32', 'tf32', 'fp16', 'bf16', 'int8'].map((f) =>
            cap(
              f,
              'conditional',
              (t2 ? '发布稿明确指定该产品所用邃思 2.0 的计算精度。' : '云燧 i20 发布稿直接列出该计算精度。') +
                '具体输入组合、累加与指令需另核。',
              [source, 'enflame'],
              { operation: t2 ? '芯片计算规格' : '板卡计算规格' },
            ),
          ),
  }
})

export const extraChanges: Change[] = [
  ...enflame
    .filter((d) => seriesPower[d.family])
    .map((d) => ({
      id: d.id,
      date: reviewed,
      before: `单卡功耗 ${seriesPower[d.family]} W`,
      after: `单卡功耗待核实，${d.family} 系列功耗仅作说明`,
      reason: '招股书按系列披露功耗，未单列该型号。',
      refs: refs('enflame', 'enflame-register'),
    })),
  {
    id: 'br100',
    date: reviewed,
    before: '只有 Hot Chips 会议资料月份',
    after: '2022-08-09 发布 BR100 及壁砺 100 OAM 模组',
    reason: '以壁仞科技发布稿核对形态，技术报告另列 64 GB 容量。',
    refs: refs('br100-launch', 'br100-event', 'br100'),
  },
  {
    id: 'br2xx',
    date: reviewed,
    before: '2026-07 已公开',
    after: '2026-07-18 已有系列演讲',
    reason: '采用公司回顾明确记载的演讲日。超节点方案发表不能视作独立显卡发布。',
    refs: refs('br2'),
  },
  {
    id: 'mtt-s5000',
    date: reviewed,
    before: '仅列 2025 年集群交付',
    after: '型号记录为 2025-06-30，80 GB 规格见 2026-04-27 年报，撤下单卡供货年份',
    reason: '公司招股书申报稿已列出 S5000。年报确认集群已部署，未列单卡供货时间。',
    refs: refs('mt-ipo-2025', 'mt-delivery'),
  },
  ...[...mlu, ...enflame].map((d) => ({
    id: d.id,
    date: reviewed,
    before: '发布记录仅列在公布字段',
    after: '正式发布 ' + d.released,
    reason: '按厂商发布稿或公司披露的产品推出年份登记，供货需另行确认。',
    refs: d.evidence!.released!,
  })),
  {
    id: 'mtt-s4000',
    date: reviewed,
    before: '产品推出月份仅列在公布字段',
    after: '正式发布 2023-09',
    reason: '按公司发展历程记录，未补推具体日期。',
    refs: refs('mt-date'),
  },

  ...Object.entries(podSpecs).map(([id, [pod, count, capacity]]) => ({
    id,
    date: reviewed,
    before: '部署记录只列板卡数与散热',
    after: `${pod} 配置 ${count} 张卡，整机柜存储容量为 ${capacity} TB`,
    reason: '对照注册稿板卡和系统两张表，单卡显存容量仍待核实。',
    refs: refs('enflame-register', 'enflame'),
  })),
  {
    id: 'enflame-l600',
    date: reviewed,
    before: '交付进度仅引用 9 月上市公告书',
    after: '补充 6 月注册稿的交付进度和模组规格',
    reason: '两次披露均说明当时尚未大规模量产交付。产品发布年份不能代替实际供货时间。',
    refs: refs('enflame-register', 'l600'),
  },
  {
    id: 'br100',
    date: reviewed,
    before: '按 Hot Chips 报告年份登记 2022 年发布',
    after: '2022 年 8 月已有 64 GB OAM 版公开资料',
    reason: '会议资料能确认具体版本已公开，无法单独确定首发日。',
    refs: refs('br100', 'br100-launch', 'br100-event'),
  },
  ...['enflame-s60', 'enflame-l600'].map((id) => ({
    id,
    date: reviewed,
    before: '发布年份只列条目资料',
    after: '发布年份直接引用公司产品演进图',
    reason: '按加速卡及模组行核对产品发布年份，保留实际供货时间待核实。',
    refs: refs('enflame'),
  })),
  {
    id: 'mlu370-x4',
    date: reviewed,
    before: '推出年份待核实',
    after: '2021 年推出',
    reason: '公司在投资者问答注释中按型号区分 X4 和 X8 的推出年份。',
    refs: refs('mlu370-year'),
  },
  {
    id: 'br2xx',
    date: reviewed,
    before: '没有时间记录',
    after: '2026 年 7 月已有公开演讲',
    reason: '按厂商回顾中明确点名的 WAIC 演讲时间记录，未推定具体板卡首发或量产。',
    refs: refs('br2'),
  },
  {
    id: 'mtt-s5000',
    date: reviewed,
    before: '未列供货时间',
    after: '2025 年已用于交付的集群',
    reason: '年报区分实际部署的报告期与年报披露日期，单卡首发日仍未知。',
    refs: refs('mt-delivery', 'mt-report'),
  },
  {
    date: verified,
    id: 'mtt-s5000',
    before: '推理配方只标注 FP8 大类',
    after: '核实两种 FP8 前向输入、FP16、FP32 输入输出、TF32 乘法及 W4A8 权重与缩放因子',
    reason: '按 MATE 接口和 torchada 架构表限定算子。打包 FP4 权重不代表原生 FP4 矩阵乘。',
    refs: refs('mate', 'mate-fa', 'mate-w4a8', 'torchada-mp31'),
  },
  ...['yunsui-t20', 'yunsui-t21'].map((id) => ({
    date: verified,
    id,
    before: '仅查到 T2x 训练系列年份及系统部署',
    after: '2021-07-07 同日发布，补充邃思 2.0 的五种计算格式',
    reason: '厂商发布稿点名 T20、T21 及所用芯片。卡级峰值仍保留未知。',
    refs: refs('gcu-t2', 'enflame'),
  })),
  {
    date: verified,
    id: 'yunsui-i20',
    before: '仅确认云燧 i2x 系列功耗',
    after: '补入 i20 发布日期、HBM2E、819 GB/s 与五种计算格式',
    reason: '厂商披露了 i20 独立规格。缺少明确稀疏条件，峰值保留在正文。',
    refs: refs('gcu-i20', 'enflame'),
  },
  {
    date: verified,
    id: 'enflame-s60',
    before: '缺少按型号列出的精度记录',
    after: '新增 FP16、BF16 和 INT8 条件推理路径',
    reason: '厂商 vLLM-GCU 0.11.0 文档明确列出 S60 和 TopsRider 版本。',
    refs: refs('gcu-s60'),
  },
]

const mt: Device[] = [
  {
    vendor: '摩尔线程',
    family: 'MTT S 系列',
    id: 'mtt-s4000',
    name: 'MTT S4000',
    variant: '双槽 · 48 GB',
    aliases: ['Moore Threads S4000'],
    arch: 'quyuan',
    chip: 'QY102AA-800',
    role: '全功能 GPU 智算卡',
    uses: ['训练', '推理', '图形', '科学计算'],
    date: '2023-09',
    released: '2023-09',
    updated: reviewed,
    status: '已发布',
    summary:
      '曲院架构兼顾 AI 计算、渲染和多媒体。厂商在同一张卡上分别列出 FP16 向量和张量峰值，选择 Roofline 之前应确认内核运算路径。',
    memory: 48,
    memoryType: 'GDDR6',
    bandwidth: 768,
    power: 450,
    bus: 'PCIe 5.0 ×16',
    link: 'MTLink · ×8 SerDes',
    specs: [fact('频率与散热', '核心 1.5 GHz，双槽被动散热，450 W 为整卡功耗。', 's4000')],
    storage: [fact('显存带宽', '384 bit × 16 Gb/s ÷ 8 = 768 GB/s。', 's4000')],
    network: [fact('MTLink', '金手指 ×8 SerDes，PAM4，最高 56 Gb/s。协议开销及双向口径需另核。', 's4000')],
    software: [
      fact(
        'MUSA',
        '规格书列出对 DeepSpeed、Colossal AI 和 Megatron 的适配。musify 可协助迁移 CUDA 代码。',
        's4000',
        's4000-intro',
      ),
    ],
    peaks: [
      peak('fp32', 25, false, 's4000', '向量 · 1.5 GHz 规格'),
      peak('fp16', 25, false, 's4000', '向量 · 1.5 GHz 规格'),
      peak('tf32', 50, true, 's4000', '张量 · 1.5 GHz 规格'),
      peak('fp16', 100, true, 's4000', '张量 · 1.5 GHz 规格'),
      peak('bf16', 100, true, 's4000', '张量 · 1.5 GHz 规格'),
      peak('int8', 200, true, 's4000', '张量 · 1.5 GHz 规格'),
    ],
    support: [
      ...['fp32', 'fp16'].map((f) =>
        cap(f, 'native', '规格明确列出该格式的向量算力。', ['s4000'], { operation: '向量计算' }),
      ),
      ...['tf32', 'fp16', 'bf16', 'int8'].map((f) =>
        cap(
          f,
          'matrix',
          'Tensor 核心与规格表共同确认张量计算能力，指令及累加精度待核。',
          ['s4000', 's4000-intro'],
          { operation: '张量计算' },
        ),
      ),
      cap('fp64', 'conditional', '产品介绍列出 FP64，规格书未细分执行途径和峰值。', ['s4000-intro']),
    ],
    refs: refs('s4000', 'mt-driver', 'mt-date'),
    evidence: {
      date: refs('mt-date'),
      released: refs('mt-date'),
      status: refs('mt-date'),
      memory: refs('s4000'),
      memoryType: refs('s4000'),
      bandwidth: refs('s4000'),
      power: refs('s4000'),
      chip: refs('s4000'),
      bus: refs('s4000'),
      link: refs('s4000'),
    },
  },
  {
    vendor: '摩尔线程',
    family: 'MTT S 系列',
    id: 'mtt-s5000',
    updated: reviewed,
    documentedBy: '2026-04-27',
    modelDocumentedBy: '2025-06-30',
    notes: [
      fact(
        '型号记录',
        '2025 年 6 月的招股书申报稿已列出平湖架构 S5000。型号出现时间不能用作 80 GB 板卡首发日。',
        'mt-ipo-2025',
      ),
      fact(
        '集群部署与配置',
        '2025 年内夸娥集群已投入使用。2026 年 4 月 27 日披露的年报同时列出 80 GB 单卡规格，但未单列该容量版本的交付日期。',
        'mt-delivery',
      ),
    ],
    name: 'MTT S5000',
    variant: '80 GB',
    aliases: ['Moore Threads S5000'],
    arch: 'pinghu',
    chip: 'PH100',
    role: '全功能 GPU 智算卡',
    uses: ['训练', '推理', '科学计算'],
    status: '已部署',
    summary:
      '基于平湖 PH100 的训推一体智算卡。公司 2025 年报确认集群商业化，另有八卡 Megatron Bridge 训练示例和 vLLM-MUSA 推理配方。',
    memory: 80,
    bandwidth: 1600,
    link: 'MTLink',
    specs: [
      fact(
        '模组与散热',
        '厂商列出风冷和液冷两种 OAM 模组。年报的容量和带宽未按散热方案细分。',
        's5000',
        'mt-report',
      ),
    ],
    network: [
      fact(
        '卡间互联',
        'MGX 平台以 MTLink 连接 8 颗 S5000 OAM 模组。年报列卡间带宽约 800 GB/s，未明确方向，不作为单向通信带宽。',
        's5000',
        'mt-report',
      ),
    ],
    compute: [
      fact(
        '稠密算力',
        '年报称单卡 AI 稠密算力最高 1,000 TFLOP/s，未注明输入与累加格式。此值不归入特定精度。',
        'mt-report',
      ),
    ],
    software: [
      fact(
        'MP31 · FP8 Wgrad',
        'MUSA 5.2.0，MATE 提案 #12 的 Mode B 使用 (1, 1, 128) 分组，提供 TN 和 NT 权重梯度路径。Mode A 为 (1, 128, 128) 的 NT 和 NN。提案未合入，不能据此推断默认版本或 MXFP8 支持。',
        's5000-mp31',
      ),
      fact(
        'TrainingSuite 2.2.0',
        '8 卡，每卡 80 GB。多模态示例使用 Megatron Bridge 0.4.2、Megatron Core 0.19、Python 3.12 与 training-musa-adaptor。',
        's5000-bridge',
      ),
      fact(
        'vLLM-MUSA 0.28.0',
        'Qwen3-8B 有 FP8 服务配置。参考条件约 4K 输入、1K 输出及有界并发。',
        's5000-vllm',
      ),
    ],
    research: [
      fact(
        'FP8 · Transformer 单层训练',
        '厂商联合实验报告单层 FP8 核心矩阵达到自身实测参考峰值的 94.92%，包括权重梯度计算。该比例不能换算为理论 TFLOP/s，也未证明整模型 FP8 收敛或具体编码。',
        's5000-layer',
      ),
      fact(
        'Qwen3-VL-32B-Instruct',
        '文档记录 5 步 SFT 与 100 步随机初始化训练，未验证 FP8 收敛。',
        's5000-bridge',
      ),
    ],
    peaks: [],
    support: [
      cap(
        'bf16',
        'conditional',
        '服务配方覆盖 Qwen3.5-0.8B、2B、4B、9B 等。切换模型与并发配置要重新验证。',
        ['s5000-vllm'],
        { software: 'vLLM-MUSA 0.28.0', operation: '推理' },
      ),
      cap('fp64', 'conditional', '平湖 PH100 产品页列出 FP64，具体算子及峰值待核。', ['s5000']),
      ...['fp16', 'bf16'].map((f) =>
        cap(
          f,
          'conditional',
          'FlashAttention 前向允许该输入。无 qv 时 Q/K 和 V 的头维需为偶数，使用 qv 时需为 8 的倍数，并满足内核资源约束。',
          mateFA,
          { operation: 'FlashAttention 前向', input: f.toUpperCase(), software: mateBuild },
        ),
      ),
      ...['e4m3fn', 'e5m2'].map((f) =>
        cap(
          f,
          'conditional',
          '前向输入已核实。无 qv 时头维为 4 的倍数，有 qv 时为 8 的倍数。此接口没有给出 FP8 反向或对应的矩阵指令。',
          mateFA,
          {
            operation: 'FlashAttention 前向',
            input: 'torch.float8_' + f,
            scale: '可选 q_descale、k_descale、v_descale，形状为 [批量, KV 头数]',
            software: mateBuild,
          },
        ),
      ),
      ...['fp32', 'tf32'].map((f) =>
        cap(
          f,
          'conditional',
          'MP31 上向 FlashAttention-3 传入 FP32 张量时，QK 和 PV 两次乘法使用 TF32。前向输出与 LSE 为 FP32。',
          [...mateFA, 'torchada-mp31'],
          {
            operation: f === 'fp32' ? '注意力输入与输出' : '注意力乘法',
            input: 'Q、K、V 为 FP32',
            output: 'FP32',
            software: mateBuild + ' · 需要 JIT 编译',
          },
        ),
      ),
      cap(
        'e2m1',
        'conditional',
        'DeepGEMM 适配器读取打包的 E2M1 权重。torchada 的 mp_31 能力表明确没有原生 FP4 转换与矩阵乘指令。',
        mateMoE,
        {
          operation: '分组 W4A8 权重',
          input: 'E4M3FN 激活 × E2M1 权重',
          layout: '每字节打包两个值，使用 torch.int8 容器',
          scale:
            'B 每 32 个值一组。适配器把 B 缩放拆成 UE8M0 指数码和 FP32 尾处理因子，不能只凭组长认定符合 OCP MXFP4。',
          software: mateBuild,
        },
      ),
      cap(
        'e8m0',
        'convert',
        '适配器把 FP32 权重缩放因子向上取到 2 的幂，以 UE8M0 指数码保存，编码限于 1–254。仅用于缩放。',
        mateMoE,
        {
          operation: '分组 W4A8 缩放因子转换',
          scale: 'B 每 32 个权重一组。适配 DeepGEMM 的 A 每 128 个元素一组时要求 K = 128。',
          software: mateBuild,
        },
      ),
    ],
    refs: refs('mt-report', 'mt-delivery', 'mt-ipo-2025', 'mt-driver', 's5000', 's5000-bridge'),
    evidence: {
      documentedBy: refs('mt-delivery'),
      modelDocumentedBy: refs('mt-ipo-2025'),
      memory: refs('mt-report', 's5000-bridge'),
      bandwidth: refs('mt-report'),
      status: refs('mt-delivery'),
      chip: refs('mt-driver'),
      link: refs('mt-driver'),
    },
  },
]
export const extraDevices: Device[] = [...mlu, ...br, ...enflame, ...mt]
export const extraArches: Arch[] = [
  {
    id: 'mluarch03',
    name: 'MLUarch03',
    vendor: '寒武纪',
    summary: '思元 370 使用张量浮点运算单元，同时集成编解码资源。具体封装会改变整卡内存和互联。',
    units: '张量浮点单元，X8 双芯四芯粒',
    isa: '张量浮点支持 FP32、FP16、BF16，整数详情见板卡。',
    memory:
      'X4 与 X8 分别为 24 和 48 GB LPDDR5。另有 75 W 半高半长推理卡 S4 / S8，合并规格表列出 24 和 48 GB 两档，带宽为 307.2 GB/s，未逐型号标明容量。',
    link: 'X8 引出 MLU-Link，PCIe 4.0 ×16。',
    change: 'X4 与 X8 为同代不同配置。X8 扩展容量与多卡接口，不能按芯片数推算算力。',
    refs: refs('mlu370', 'mlu370-x4', 'mlu370-x8', 'mlu370-launch', 'mlu370-s'),
  },
  {
    id: 'biren-br100',
    name: 'BR100 计算架构',
    vendor: '壁仞',
    date: '2022',
    summary: '采用芯粒方案，SPC 内包含多个执行单元。T-core 进行张量乘加，V-core 负责向量算术。',
    units: '32 SPC，每个 SPC 16 EU',
    isa: 'BF16 三维 MMA，TF32+ 为 E8M15。',
    memory: '每个 SPC 具备 L2 / Scratchpad，模组配备 64 GB HBM2E。',
    link: '裸片间 D2D，卡间 BLink。',
    change: '该页以 Hot Chips 披露的 BR100 为基线，未把 OAM 板卡参数移用于 BR104。',
    refs: refs('br100', 'br100-launch', 'br100-event'),
  },
  {
    id: 'biren-br2xx',
    name: 'BR2xx 芯粒架构',
    vendor: '壁仞',
    previous: 'biren-br100',
    summary: 'BR2xx 延续芯粒方案，并集成面向超节点的互联能力。这里按系列披露整理，微架构代号待核实。',
    units: 'Chiplet GPU，单元规模未公布',
    isa: '已提及 FP8、FP4，细分编码待核。',
    memory: '披露带宽提升方向，未给出统一 SKU 数值。',
    link: 'BLink 2.0，配合电互联或 NPO 方案。',
    change: '对照 BR100，本次 WAIC 方案重点公布 FP8、FP4 和超节点网络。',
    refs: refs('br2', 'br100'),
  },
  ...(
    [
      [
        'gcu-2',
        '2',
        '邃思 2.0',
        '2021',
        undefined,
        '云燧 T2x 面向云端训练，包含 T20 与 T21 的部署记录。',
        '训练系统提供风冷和液冷方案。',
      ],
      [
        'gcu-25',
        '2.5',
        '邃思 2.5',
        '2021',
        'gcu-2',
        '云燧 i2x 是面向推理的专用产品分支，采用风冷 PCIe 板卡。',
        '与训练分支相比，系列功耗从 300 W 降至 150 W，应用领域也不同。',
      ],
      [
        'gcu-3',
        '3',
        '邃思 320',
        '2024',
        'gcu-25',
        'S60 面向云端推理。公开材料列出 32 卡 P3110 系统。',
        '第三代推理卡 S60 列出 300 W，未获同任务吞吐对照。',
      ],
      [
        'gcu-4',
        '4',
        '邃思 400',
        '2025',
        'gcu-3',
        'L600 整合训练与推理。ESL 平台使用 RoCE 组织多卡超节点。',
        '相较 S60，本代披露 FP8 并支持单层最多 128 卡全互联拓扑。',
      ],
    ] as const
  ).map(([id, gen, chip, date, previous, body, change]) => ({
    id,
    name: 'GCU-CARA ' + gen,
    vendor: gcu,
    date,
    previous,
    summary: chip + ' 对应的计算架构，年份采用芯片发布口径。' + body,
    units: 'GCU-CARE 矩阵加速单元，启用规模待核。',
    isa: '自主指令集，具体操作数表未披露。',
    memory:
      gen === '2'
        ? '邃思 2.0 的四颗 HBM2E 高配最高 64 GB。'
        : gen === '2.5'
          ? 'i20 采用 HBM2E，带宽 819 GB/s。'
          : '节点存储容量与单卡设备内存需分开。',
    link: 'GCU-LARE 为公司片间互联技术，带宽按型号核实。',
    change,
    refs: refs('enflame', ...(gen === '2' ? ['gcu-t2'] : gen === '2.5' ? ['gcu-i20'] : [])),
  })),
  {
    id: 'quyuan',
    name: '曲院',
    aliases: ['QuYuan', 'MUSA 3'],
    vendor: '摩尔线程',
    date: '2023-09',
    summary: '第三代 MUSA 架构覆盖 AI 加速、图形、多媒体和科学计算。S4000 规格单列向量与张量计算。',
    units: '第三代 MUSA 核心 + Tensor 核心',
    isa: 'S4000 列出 TF32、FP16、BF16、INT8 张量路径。',
    memory: 'S4000 使用 384 bit GDDR6。',
    link: 'PCIe 5.0 与 MTLink。',
    change: '以 S4000 作为本代基线，缺少同口径前代运行数据。',
    refs: refs('mt-date', 's4000', 's4000-intro', 'mt-driver'),
  },
  {
    id: 'pinghu',
    name: '平湖',
    aliases: ['PingHu', 'MUSA 4'],
    vendor: '摩尔线程',
    previous: 'quyuan',
    summary:
      '第四代平湖架构对应 PH100，面向生成式 AI 与高性能计算。产品与软件示例分别说明硬件范围和框架路径。',
    units: 'PH100 全功能 GPU，单元数量待核。',
    isa: '厂商披露 FP8 到 FP64，未指定全部中间编码。',
    memory: 'S5000 具有 80 GB 设备内存，标称带宽 1.6 TB/s。',
    link: 'MTLink 多卡互联。',
    change: '相比曲院 S4000 的 48 GB 和 768 GB/s，S5000 增加了容量和标称带宽。',
    refs: refs('mt-driver', 's5000', 'mt-report', 's4000'),
  },
]
