import type { Change, Device, Source } from '../model'
import { cap, fact, peak, refs, src } from './vendors-shared'

const presented = '2026-12-15'
const checked = '2026-12-29'
const models = 'h-dc4-models'
const event = 'h-dc4-event'
const spec = 'h-s4000-spec'
const report = 'h-s4000-event'

// The slides and their host articles document the same HAIC presentation.
export const fourthSources: Source[] = [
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

const flagship = design('S4000', 4, '超节点与超集群', ['训练', '推理'])
const s4000: Device = {
  ...flagship,
  variant: '288 GB · 4 个计算芯粒',
  summary:
    'S4000 采用 4 个计算芯粒，面向超节点和超集群。设计指标包括 288 GB 显存、7.2 TB/s 显存带宽及 MXFP4、NVFP4 张量计算能力。实际供货与算子表现仍待验证。',
  memory: 288,
  bandwidth: 7200,
  power: 3000,
  specs: [
    ...(flagship.specs ?? []),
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
      [spec],
      { operation: '稠密张量计算设计指标' },
    ),
    ...['mxfp4', 'nvfp4'].map((format) =>
      cap(
        format,
        'conditional',
        `S4000 的设计指标将 ${format.toUpperCase()} 列为张量计算格式。尚未核实指令、缩放因子布局和软件要求。不能据此确认不带缩放因子的 E2M1 矩阵输入。`,
        [spec],
        { operation: '分块张量计算设计指标' },
      ),
    ),
  ],
  evidence: {
    ...flagship.evidence,
    variant: refs(models, spec),
    date: refs(models, event, spec, report),
    memory: refs(spec),
    bandwidth: refs(spec),
    power: refs(spec),
  },
  refs: refs(spec, report, models, event, 'dc4'),
}

export const fourthCards: Device[] = [
  design('S1000', 1, '智能终端', ['推理']),
  design('S2000', 2, 'AI 服务器', ['训练', '推理']),
  s4000,
]

export const fourthChanges: Change[] = fourthCards.map((d) => ({
  id: d.id,
  date: checked,
  before: '仅有深算四号代际概览',
  after: `单列 ${d.name}（${d.variant}）及大会公布日期`,
  reason:
    d.id === s4000.id
      ? '现场设计指标表点名 S4000，逐项记录显存、峰值 TDP 和浮点能力。张量计算规格不推及指令级支持。'
      : '现场演示页列出各型号的计算芯粒数量。该型号不沿用 S4000 的显存和精度。',
  refs: d.refs,
}))
