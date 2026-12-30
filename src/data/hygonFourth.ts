import type { Change, Device, Source } from '../model'
import { cap, fact, peak, refs, src } from './vendors-shared'

const presented = '2026-12-15'
const checked = '2026-12-29'
const models = 'h-dc4-models'
const event = 'h-dc4-event'
const spec = 'h-s4000-spec'
const report = 'h-s4000-event'
const reviewed = '2026-12-30'
const s2x64 = 'h-s2-64'
const s2x96 = 'h-s2-96'
const topology = 'h-s4-topology'
const s4x96 = 'h-s4-96'
const s4x192 = 'h-s4-192'
const scalex = 'h-scalex'
const sse = 'h-dc4-sse'

// The slides and their host articles document the same HAIC presentation.
const launchSources: Source[] = [
  src(
    models,
    '海光信息 · 澎湃新闻现场照片',
    'HAIC 2026 · 深算四号三个版本',
    'https://imgpai.thepaper.cn/newpai/image/media/1797299379017_tBF5tQ_1797299389876.jpg?x-oss-process=image%2Fresize%2Cw_1024',
    presented,
    '演示页中部 · S1000、S2000 和 S4000',
    '三款分别采用 1、2 和 4 个计算芯粒。演示页未列出各型号的显存和精度。',
    '厂商演示页',
  ),
  src(
    event,
    '澎湃新闻',
    '海光信息发布深算四号计算芯片',
    'https://www.thepaper.cn/newsDetail_forward_34700881',
    presented,
    '周玲 · 三个版本及第二张现场照片',
    '记录北京光合组织大会日期和三款产品的应用场景。型号名称见同场投影片。',
    '现场报道',
  ),
  src(
    spec,
    '海光信息 · 中关村在线现场照片',
    'HAIC 2026 · 深算四号（S4000）设计指标',
    'https://doc-fd.zol-img.com.cn/t_s2000x2000/g8/M00/0A/07/ChMkLWsgzryIYC8aAB6RDjmOjdoAAKozgHqGmYAHpEm090.jpg',
    presented,
    '深算四号列 · 算力、显存、晶体管数量和峰值 TDP',
    '标题点名 S4000，右上角注明设计指标。FP8/FP6 和 MXFP4/NVFP4 分别合列，未列具体机器指令。',
    '厂商演示页',
  ),
  src(
    report,
    '中关村在线',
    '海光发布深算四号 DCU',
    'https://nb.zol.com.cn/1284/12844828.html',
    presented,
    '第三张现场照片 · S4000 设计指标表',
    '正文将 3.15 PFLOPS 一项写为 FP8/FP16，现场表格为 FP8/FP6。按表格记录。',
    '现场报道',
  ),
].map((s) => ({ ...s, checked }))

// The 96-card air-cooled cluster and the scaleX96 rack use different devices.
// Both diagrams are part of the same presentation, not independent measurements.
const systemSources: Source[] = [
  src(
    sse,
    '海光信息 · 上证 e 互动',
    '深算四号产品进度与 288 GB 配置',
    'https://sns.sseinfo.com/qadetail.do?weiboId=1799342',
    '2026-12-24 15:50',
    '海光信息（688041）关于产品发布、量产交付及性能参数的答复',
    '确认 12 月 15 日发布，回复时处于客户验证与量产准备阶段。公司列出 288 GB、7.2 TB/s、FP16、FP8、MXFP4 和 NVFP4，未逐款点名。型号依据另见大会设计表。',
    '公司回复',
  ),
  src(
    s2x64,
    '中科曙光 · 芯智讯现场照片',
    'HAIC 2026 · scaleX32 / scaleX64 液冷超节点',
    'https://q4.itc.cn/images01/20261215/3e6e4ecaa8e64bac9e13c607e691ff9a.png',
    presented,
    '右侧 scaleX64 · 64 颗 S2000',
    '整机 FP8 为 83 PFLOPS，FP4 为 166 PFLOPS，显存 9.2 TB，聚合显存带宽 217.6 TB/s。单卡数值仅可按卡数估算。',
    '厂商演示页',
  ),
  src(
    s2x96,
    '中科曙光 · 芯智讯现场照片',
    'HAIC 2026 · 解耦式风冷超节点服务器',
    'https://q2.itc.cn/images01/20261215/d9f7d17c438541a38f2b20492ca605ff.png',
    presented,
    '左侧 96 颗 S2000 与右侧 12 台服务器',
    '风冷方案的 FP8 为 125 PFLOPS，FP4 为 250 PFLOPS，显存 13.8 TB，聚合显存带宽 326.4 TB/s。与 scaleX96 分开记录。',
    '厂商演示页',
  ),
  src(
    topology,
    '中科曙光 · 芯智讯现场照片',
    'HAIC 2026 · scaleX96 与 scaleX192 组网',
    'https://q5.itc.cn/images01/20261215/81b64a9b67c547449f8485ac395894b0.png',
    presented,
    '左右两列 · 计算芯片与整机规模',
    '两列分别写明 96 颗与 192 颗 S4000。用于识别整机对比表的芯片型号，不能单独证明单卡 BF16 能力。',
    '厂商演示页',
  ),
  src(
    s4x96,
    '中科曙光 · 芯智讯现场照片',
    'HAIC 2026 · scaleX96 与 GB300 NVL72 对照',
    'https://q8.itc.cn/images01/20261215/3028d7778acf4896987a6dc6110117d6.png',
    presented,
    'scaleX96 列 · FP16/BF16 Tensor',
    '整机 FP16 与 BF16 合列 151 PFLOPS，未给出单卡 BF16 指令或独立数值。',
    '厂商演示页',
  ),
  src(
    s4x192,
    '中科曙光 · 芯智讯现场照片',
    'HAIC 2026 · scaleX192 与 GB300 NVL72 对照',
    'https://q0.itc.cn/images01/20261215/e34ac3c613c449da8d97c849891df1e5.png',
    presented,
    'scaleX192 列 · FP16/BF16 Tensor',
    '整机 FP16 与 BF16 合列 302 PFLOPS，未给出单卡 BF16 指令或独立数值。',
    '厂商演示页',
  ),
  src(
    scalex,
    '中科曙光',
    '这一次，我们带来的远不止超节点',
    'https://www.sugon.com/product/storage/news_detail/3091?cate_p_id=',
    'HAIC 2026 · 12 月 15 日大会',
    '两款单柜超节点与解耦式风冷方案',
    '12 台 scaleX8 可互联为 96 卡风冷系统。单柜的 scaleX96、scaleX192 和液冷的 scaleX64 另列。具体卡型见同期演示页。',
    '厂商发布稿',
  ),
].map((s) => ({ ...s, checked: reviewed }))

export const fourthSources = [...launchSources, ...systemSources]

function design(model: string, count: number, role: string, uses: string[]): Device {
  return {
    id: 'hygon-' + model.toLowerCase(),
    vendor: '海光',
    family: '深算 DCU',
    name: 'DCU ' + model,
    aliases: ['Hygon ' + model, '海光 ' + model, '深算四号 ' + model],
    variant: count + ' 个计算芯粒',
    arch: 'dcu-gen4',
    role,
    uses,
    status: '已公布',
    date: presented,
    updated: checked,
    summary: `${model} 属于深算四号，采用 ${count} 个计算芯粒，面向${role}。该型号的显存、功耗与精度规格仍待核实。`,
    specs: [fact('代际依据', `海光在深算四号演示页中将 ${model} 列为 ${count} 个计算芯粒的版本。`, models)],
    software: [
      fact(
        '适配进度',
        '发布公告披露深算四号已送工程样片进行适配，未列出各型号的编译目标与可用软件版本。',
        'dc4',
      ),
    ],
    notes: [
      fact(
        '时间口径',
        '公布日期取自大会当天的型号展示。系列公告未逐款披露正式发布、上市或供货日期。',
        models,
        event,
        'dc4',
      ),
    ],
    peaks: [],
    support: [],
    evidence: {
      family: refs('dcu-line', 'dc4'),
      arch: refs(models),
      name: refs(models),
      variant: refs(models),
      status: refs(models, 'dc4'),
      date: refs(models, event),
    },
    refs: refs(models, event, 'dc4'),
  }
}

const server = design('S2000', 2, 'AI 服务器', ['训练', '推理'])
const s2000: Device = {
  ...server,
  updated: reviewed,
  summary:
    '两套超节点的整机数据折算后，每张 S2000 约有 144 GB 显存、3.4 TB/s 显存带宽。单卡规格和 FP8、FP4 的具体格式仍待核实。',
  storage: [
    fact(
      '显存估算',
      '按十进制换算，64 卡 scaleX64 的 9,200 GB ÷ 64 和 96 卡风冷系统的 13,800 GB ÷ 96 均为 143.75 GB。整机容量有舍入，单卡只取约 144 GB。',
      s2x64,
      s2x96,
    ),
    fact(
      '带宽估算',
      '按卡数均分聚合显存带宽，217.6 TB/s ÷ 64 和 326.4 TB/s ÷ 96 均为 3.4 TB/s。实际单卡带宽待验证。',
      s2x64,
      s2x96,
    ),
  ],
  compute: [
    fact(
      '整机 FP8 与 FP4',
      '64 卡液冷系统分别标为 83 和 166 PFLOPS，96 卡风冷系统分别标为 125 和 250 PFLOPS。均未注明元素编码、分块方式或缩放因子。',
      s2x64,
      s2x96,
    ),
  ],
  network: [
    fact(
      '两种 96 卡系统',
      '12 台 scaleX8 互联的风冷方案合计使用 96 颗 S2000。单柜 scaleX96 采用 96 颗 S4000，两者的整机数据分开记录。',
      scalex,
      s2x96,
      topology,
    ),
  ],
  refs: [...server.refs, ...refs(s2x64, s2x96, scalex, topology)],
}

const flagship = design('S4000', 4, '超节点与超集群', ['训练', '推理'])
const s4000: Device = {
  ...flagship,
  updated: reviewed,
  variant: '288 GB · 4 个计算芯粒',
  summary:
    'S4000 采用 4 个计算芯粒，面向超节点和超集群。设计指标包括 288 GB 显存、7.2 TB/s 显存带宽及 MXFP4、NVFP4 张量计算能力。实际供货与算子表现仍待验证。',
  memory: 288,
  bandwidth: 7200,
  power: 3000,
  specs: [
    ...(flagship.specs ?? []),
    fact(
      '公司披露',
      '海光 12 月 24 日回复中列出的 288 GB、7.2 TB/s 和 FP16、FP8、MXFP4、NVFP4 与 S4000 设计表相符。回复未逐款点名，未将这些参数套用于 S1000 或 S2000。',
      sse,
      spec,
    ),
    fact(
      '设计指标',
      '2900 亿个晶体管，峰值 TDP 为 3000 W。功耗字段采用此设计值，实际运行功耗取决于负载和整机配置。',
      spec,
    ),
  ],
  storage: [fact('显存设计', '容量 288 GB，带宽 7.2 TB/s，按十进制折合 7200 GB/s。', spec)],
  compute: [
    fact('矢量与张量', 'FP32 矢量为 98 TFLOPS，FP16 稠密张量为 1.6 PFLOPS。均为设计指标。', spec),
    fact('FP8 与 FP6', '两类稠密张量计算共用一行 3.15 PFLOPS，未指明元素编码和缩放方式。', spec),
    fact(
      '分块浮点',
      'MXFP4 与 NVFP4 张量计算合列 6.3 PFLOPS。表中未注明这一行的稀疏条件，暂不纳入稠密峰值对比。',
      spec,
    ),
    fact(
      '整机 BF16',
      'scaleX96 和 scaleX192 分别使用 96 和 192 颗 S4000。两张对照表将 FP16/BF16 合列为 151 和 302 PFLOPS。单芯片规格表未单列 BF16，暂不计入单卡原生矩阵支持或峰值。',
      topology,
      s4x96,
      s4x192,
      spec,
    ),
  ],
  peaks: [
    peak('fp32', 98, false, spec, 'S4000 的 FP32 矢量设计值。'),
    peak('fp16', 1600, true, spec, 'FP16 稠密张量设计值，未列累加精度。', {
      formula: '1.6 PFLOPS × 1000 = 1600 TFLOPS',
    }),
    ...['fp8', 'fp6'].map((format) =>
      peak(format, 3150, true, spec, 'FP8 和 FP6 稠密张量设计值合列，仅按精度族记录，不能相加。', {
        formula: '3.15 PFLOPS × 1000 = 3150 TFLOPS',
      }),
    ),
  ],
  support: [
    cap('fp32', 'conditional', 'S4000 设计指标列明 FP32 矢量运算，未指定具体指令或矩阵输入。', [spec], {
      operation: '矢量计算设计指标',
    }),
    cap(
      'fp16',
      'conditional',
      'S4000 设计指标列明 FP16 稠密张量运算。未核实机器指令、累加类型及软件要求。',
      [spec, sse],
      { operation: '稠密张量计算设计指标' },
    ),
    ...['mxfp4', 'nvfp4'].map((format) =>
      cap(
        format,
        'conditional',
        `S4000 的设计指标将 ${format.toUpperCase()} 列为张量计算格式。尚未核实指令、缩放因子布局和软件要求。不能据此确认不带缩放因子的 E2M1 矩阵输入。`,
        [spec, sse],
        { operation: '分块张量计算设计指标' },
      ),
    ),
  ],
  evidence: {
    ...flagship.evidence,
    variant: refs(models, spec),
    date: refs(models, event, spec, report),
    memory: refs(spec, sse),
    bandwidth: refs(spec, sse),
    power: refs(spec),
  },
  refs: refs(spec, report, models, event, 'dc4', topology, s4x96, s4x192, sse),
}

export const fourthCards: Device[] = [design('S1000', 1, '智能终端', ['推理']), s2000, s4000]

const launchChanges: Change[] = fourthCards.map((d) => ({
  id: d.id,
  date: checked,
  before: '仅有深算四号代际概览',
  after: `单列 ${d.name}（${d.variant}）及大会公布日期`,
  reason:
    d.id === s4000.id
      ? '现场设计指标表点名 S4000，逐项记录显存、峰值 TDP 和浮点能力。张量计算规格不推及指令级支持。'
      : '现场演示页列出各型号的计算芯粒数量。该型号不沿用 S4000 的显存和精度。',
  refs: d.id === s4000.id ? refs(spec, report, models, event, 'dc4') : refs(models, event, 'dc4'),
}))

export const fourthChanges: Change[] = [
  ...launchChanges,
  {
    id: 'dcu-4',
    date: reviewed,
    before: '公告记录送样和生态适配',
    after: '补入 12 月 24 日客户验证与量产准备进度',
    reason: '公司在上证 e 互动直接回复项目进度。仍未确认正式供货日期。',
    refs: refs(sse, 'dc4'),
  },
  {
    id: s2000.id,
    date: reviewed,
    before: '仅记录芯粒数量和应用场景',
    after: '补充两套系统折算的显存、带宽和整机精度记录',
    reason: '两套系统的均摊结果一致，仅作估算。整机 FP8、FP4 未列具体编码。',
    refs: refs(s2x64, s2x96, scalex, topology),
  },
  {
    id: s4000.id,
    date: reviewed,
    before: '仅记录单芯片设计指标',
    after: '交叉核对公司披露的 288 GB 配置，补充 scaleX96、scaleX192 的 FP16/BF16 合列数据',
    reason: '整机配置已确认，单卡 BF16 和对应的矩阵指令尚无独立依据。',
    refs: refs(spec, topology, s4x96, s4x192, sse),
  },
]
