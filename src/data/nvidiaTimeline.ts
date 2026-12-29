import type { Change, Source } from '../model'
import { refs } from './nvidiaCapabilities'

export const timelineChecked = '2026-12-29'

// A dated support list is evidence of public documentation, not a launch announcement.
const drivers = {
  a800: ['525.53', '2022-11', 'A800-SXM4-80GB（20F3）和 A800 80GB PCIe（20F5 / 1799）'],
  h800: ['525.105.17', '2023-03', 'H800 PCIe（2322 / 17A4）和 H800（2324 / 17A6、17A8）'],
  active: [
    '535.104.05',
    '2023-08',
    'A800 40GB Active（20F6 / 180A），区别于 40GB PCIe（17A3）。H800 NVL（233A / 183A）',
  ],
  h20: ['550.54.14', '2024-02', 'H20（2329），容量另见 MIG 表'],
  h20xl: ['550.135', '2024-11', 'H20-3e（232C），容量另见 NIM 对照表'],
} as const

const slug = (driver: string) => driver.replaceAll('.', '-')
const meta = { org: 'NVIDIA', kind: '厂商资料', checked: timelineChecked }
function launchNote(id: string, title: string, url: string, version: string, section: string): Source {
  return { ...meta, id: 'nv-' + id, title, url, version, section }
}
export const timelineSources: Source[] = [
  {
    ...meta,
    org: 'Pliops',
    kind: '部署白皮书',
    id: 'nv-h20-pliops',
    title: 'Pliops XDP LightningAI · H20-3e Setup',
    version: '2025-05',
    url: 'https://pliops.com/wp-content/uploads/2025/05/Pliops-XDP-LightningAI-LLM-WHite-Paper-May-2025.pdf#page=3',
    section:
      '第 3 页列出八张 H20-3e，每张 141 GB HBM3e。据此确认部署时的型号、容量及显存类型，SXM5 形态另查 NVIDIA 配置表。',
  },

  launchNote(
    't4-gtc',
    'Tesla T4 for Virtualization',
    'https://www.nvidia.com/content/dam/en-zz/Solutions/design-visualization/solutions/resources/documents1/Tesla-T4-for-Virtualization-Technology-Brief_Jan2019.pdf#page=2',
    '2019-01',
    '第 2 页回顾 T4 在 2018 年 GTC Japan 首次发布，具体日期取同期发布稿。',
  ),
  launchNote(
    'v100-gtc',
    'CUDA 9 Features Revealed',
    'https://developer.nvidia.com/blog/?p=7874',
    '2017-05-11',
    'Volta 章节确认 V100 在 GTC 2017 发布，具体日期据大会同期稿。仅适用于首款 16 GB。',
  ),
  {
    ...meta,
    id: 'nv-bjcloud-202408',
    kind: '平台部署资料',
    org: '北京超级云计算中心 · 清华大学存档',
    title: 'AI 算力服务 助力地学学科创新',
    url: 'https://www.dess.tsinghua.edu.cn/__local/E/CF/9E/0C92A1C18B75407812C4224621D_39428620_52A621.pdf#page=9',
    version: '2024-08',
    section:
      '第 9 页分别列出 H800 SXM5 和 A800 SXM4 的 80 GB 八卡节点，NVLink 均为双向 400 GB/s。第 18、20、21 页列 H20 96 GB 实测。部署记录不作首发日期。',
  },

  launchNote(
    'p100-gtc',
    'CUDA 8 Features Revealed',
    'https://developer.nvidia.com/blog/?p=6554',
    '2016-04-05',
    'Pascal GPU Support 一节明确首款 Tesla P100 在 GTC 2016 发布，不含后来推出的 PCIe 版本。',
  ),
  launchNote(
    'a100-gtc',
    'NVIDIA 全新 Ampere 数据中心 GPU 全面投产',
    'https://blogs.nvidia.cn/blog/nvidias-new-ampere-data-center-gpu-in-full-production/',
    '2020-05-14',
    '按正文 GTC 活动日。原文确认 A100 已交付并在当日发布 DGX A100。次月 PCIe 发布稿回溯五月 HGX A100 发布。',
  ),
  launchNote(
    'a100-sc20',
    'NVIDIA 发布 2021 财年第三季度财务报告',
    'https://blogs.nvidia.cn/blog/nvidia-announces-financial-results-for-3rd-quarter-fiscal-2021/',
    '2020-11-18',
    '数据中心业务回顾明确 SC20 发布 A100 80GB。具体日期取 11 月 16 日的 SC20 新闻稿。',
  ),
  launchNote(
    'h100-gtc',
    'NVIDIA 宣布推出 Hopper 架构，掀起新一代加速计算浪潮',
    'https://blogs.nvidia.cn/blog/nvidia-announces-hopper-architecture-the-next-generation-of-accelerated-computing/',
    '2022-03-22',
    '正文按太平洋时间确认发布 NVIDIA H100。同日架构说明分别列出 80 GB SXM 和 PCIe 型号。',
  ),
  launchNote(
    'h200-sc23',
    'NVIDIA 为全球领先的 AI 计算平台 Hopper 再添新动力',
    'https://blogs.nvidia.cn/blog/nvidia-supercharges-hopper-the-worlds-leading-ai-computing-platform/',
    '2023-11-13',
    'SC23 当天推出搭载 H200 的 HGX H200，四路和八路主板配置。此处不含随后公布的 NVL 型号。',
  ),
  launchNote(
    'ada-workstation',
    'NVIDIA 为设计师和创作者推出全新 Ada Lovelace RTX GPU',
    'https://blogs.nvidia.cn/blog/nvidias-new-ada-lovelace-rtx-gpu-arrives-for-designers-and-creators/',
    '2022-09-20',
    '正文按太平洋时间确认发布 RTX 6000 工作站 GPU，后文列出 48 GB 显存。',
  ),
  launchNote(
    'ada-gtc',
    'GTC 主题演讲集锦：NVIDIA 首席执行官发布新一代 RTX GPU 和云端 AI 工作流',
    'https://blogs.nvidia.cn/blog/keynote-gtc-nvidia-ceo/',
    'GTC 2022 秋季',
    'RTX 4090 的 GTC 发布及随后 10 月上市时间，活动日期按同期美国新闻稿。',
  ),
  launchNote(
    'rtx-ces',
    'CES 2025：NVIDIA 執行長表示 AI 正以「驚人的速度」進步',
    'https://blogs.nvidia.com.tw/blog/ces-2025-jensen-huang/',
    '2025-01-10',
    'CES 主题演讲回顾，发布 RTX 50 系列并展示 3,352 AI TOPS 的桌面 RTX 5090。发布日按美国 CES 新闻稿，未采用博客刊登日。',
  ),
  launchNote(
    'pro-gtc',
    'NVIDIA Blackwell RTX PRO 提供工作站和服务器两种规格',
    'https://blogs.nvidia.cn/blog/nvidia-blackwell-rtx-pro-workstations-servers-agentic-ai/',
    '2025-03-18',
    '按正文太平洋时间，厂商明确发布 RTX PRO Blackwell，逐项列出原始工作站、服务器与笔记本版本。后续 72 GB 版本不沿用此日。',
  ),

  {
    ...meta,
    id: 'nv-h800-pcie-record',
    title: 'NVIDIA AI Enterprise 3.1 Release Notes',
    url: 'https://docs.nvidia.com/3.1/pdf/nvidia-ai-enterprise-release-notes.pdf',
    version: '2023-04',
    section: '新增支持 NVIDIA H800 PCIe 80GB，日期按封面。',
  },
  {
    ...meta,
    id: 'nv-h800-sxm-record',
    title: 'NVIDIA AI Enterprise 4.0 Release Notes',
    url: 'https://docs.nvidia.com/ai-enterprise/4.0/pdf/nvidia-ai-enterprise-release-notes.pdf',
    version: '2024-10',
    section: 'NVIDIA H800 SXM5 80GB 与 H800XM-80C 对应表。时间取归档 PDF 封面修订月份。',
  },
  {
    ...meta,
    id: 'nv-h20-xe',
    org: '中国科学院大学',
    kind: '采购公告',
    title: '中国科学院大学信息技术中心智慧校园GPU算力采购项目中标公告',
    url: 'https://www.ccgp.gov.cn/cggg/zygg/zbgg/202504/t20250424_24496300.htm',
    version: '2025-04-24',
    section:
      'Dell PowerEdge XE9680 的 NVIDIA HGX H20 8-GPU SXM 96GB 配置。仅作容量记录，整机选件功耗不能套用到所有 H20。',
  },
  {
    ...meta,
    id: 'nv-h20-141-record',
    title: 'NIM for Large Language Models 1.13.0 · Supported Models',
    url: 'https://docs.nvidia.com/nim/large-language-models/1.13.0/supported-models.html',
    version: '2026-01-15',
    section: 'H20 141GB 的 BF16 Throughput 配置，时间取页面最后更新日。型号编码另见 NIM 设备对照表。',
  },
  {
    ...meta,
    id: 'nv-rubin-ces',
    title: 'Inside the NVIDIA Vera Rubin Platform: Six New Chips, One AI Supercomputer',
    url: 'https://developer.nvidia.com/blog/inside-the-nvidia-rubin-platform-six-new-chips-one-ai-supercomputer/',
    version: '2026-01-05',
    section: 'Rubin GPU 单颗最高 288 GB HBM4，与 CES 同日平台发布稿对照。',
  },
  {
    ...meta,
    id: 'nv-ga102-jp',
    title: 'NVIDIA Ampere GPU · RTX A6000 と NVIDIA A40',
    url: 'https://blogs.nvidia.co.jp/blog/nvidia-ampere-pro-graphics/',
    version: '2020-10-07',
    section: 'NVIDIA 日本官方博客明确两款产品及 48 GB 显存。日文版刊发日与美国报道日期分开。',
  },
  {
    ...meta,
    id: 'nv-txp-jp',
    title: '最新の TITAN、「NVIDIA TITAN Xp」 が登場',
    url: 'https://blogs.nvidia.co.jp/blog/titan-xp/',
    version: '2017-04-07',
    section: 'NVIDIA 日本官方博客所列 TITAN Xp。文末说明当时日本发售日未定。',
  },
  {
    ...meta,
    id: 'nv-a10-a30-gtc',
    title: 'NVIDIA and Global Computer Makers Launch Industry-Standard Enterprise Server Platforms for AI',
    url: 'https://nvidianews.nvidia.com/news/nvidia-and-global-computer-makers-launch-industry-standard-enterprise-server-platforms-for-ai',
    version: '2021-04-12',
    section: 'GTC 发布稿，正文明确 A30、A10 当天公布',
  },
  {
    ...meta,
    id: 'nv-a100-80pcie-isc',
    title: 'NVIDIA and Global Partners Launch New HGX A100 Systems to Accelerate Industrial AI and HPC',
    url: 'https://nvidianews.nvidia.com/news/nvidia-and-global-partners-launch-new-hgx-a100-systems-to-accelerate-industrial-ai-and-hpc',
    version: '2021-06-28',
    section: 'NVIDIA A100 80GB PCIe Performance Enhancements for AI and HPC',
  },
  {
    ...meta,
    id: 'nv-b100-gtc',
    title: 'AWS and NVIDIA Extend Collaboration to Advance Generative AI Innovation',
    url: 'https://nvidianews.nvidia.com/news/aws-nvidia-generative-ai-innovation',
    version: '2024-03-18',
    section: 'GTC 公告中 AWS 计划提供 B100 实例，未确认实际交付',
  },
  ...Object.values(drivers).flatMap(([driver, month, section]) => {
    const url = 'https://download.nvidia.com/XFree86/Linux-x86_64/' + driver + '/'
    const version = driver + ' · ' + month
    return [
      {
        ...meta,
        id: 'nv-chips-' + slug(driver),
        title: 'NVIDIA Linux ' + driver + ' · Supported NVIDIA GPU Products',
        url: url + 'README/supportedchips.html',
        version,
        section,
      },
      {
        ...meta,
        id: 'nv-archive-' + slug(driver),
        title: 'NVIDIA Linux ' + driver + ' · 驱动归档',
        url,
        version,
        section: 'Linux x86_64 安装包与 README 的归档月份',
      },
    ]
  }),
  {
    ...meta,
    id: 'nv-h100-94-record',
    title: 'NVIDIA Data Center GPU Driver Release Notes',
    url: 'https://docs.nvidia.com/datacenter/tesla/tesla-release-notes-525-105-17/index.html',
    version: '525.105.17 · 2023-03-30',
    section: 'Driver Versions 和 VBIOS，HGX H100 4-way (H100 SXM5) 94GB HBM2e PS',
  },
]

function listing([driver, month]: (typeof drivers)[keyof typeof drivers], ...extra: string[]) {
  return { month, refs: refs('chips-' + slug(driver), 'archive-' + slug(driver), ...extra) }
}
const records = {
  'h100-sxm': { month: '2022-03-22', refs: refs('hop') },
  'h100-pcie': { month: '2022-03-22', refs: refs('hop') },
  'h100-nvl': { month: '2023-03-21', refs: refs('dh1') },
  'h200-sxm': { month: '2023-11-13', refs: refs('dh2', 'h200') },

  'a800-sxm-80': listing(drivers.a800),
  'a800-pcie-80': listing(drivers.a800),
  'a800-active': listing(drivers.active),
  'h800-sxm': listing(drivers.h800, 'pci-slot', 'ha'),
  'h800-pcie': listing(drivers.h800, 'h8s'),
  'h800-nvl': listing(drivers.active, 'h8s'),
  'v100-pcie-16': { month: '2017-09', refs: refs('vpc') },
  'h100-sxm-94': { month: '2023-03', refs: refs('h100-94-record') },
  h20: listing(drivers.h20, 'mig'),
  'h20-141': listing(drivers.h20xl, 'h20-id'),
}

// Driver names in these entries do not establish the memory size.
const configurations = {
  'h800-pcie': { value: '2023-04', refs: refs('h800-pcie-record') },
  'h800-sxm': { value: '2024-08', refs: refs('bjcloud-202408', 'h800-sxm-record') },
  'h800-nvl': { value: '2023-09-12', refs: refs('h8s') },
  h20: { value: '2024-08', refs: refs('bjcloud-202408', 'h20-xe') },
  'h20-141': { value: '2025-05', refs: refs('h20-pliops', 'h20-141-record', 'h20-id') },
}
export const publicRecords: Partial<Record<string, { month: string; refs: string[] }>> = records
export const configurationRecords: Partial<Record<string, { value: string; refs: string[] }>> = configurations
export const configurationChanges: Change[] = Object.entries(configurations).map(([id, entry]) => {
  const model = records[id as keyof typeof configurations]
  return {
    id,
    date: timelineChecked,
    before: model.month + ' 驱动记录用于配置时间',
    after: '型号记录 ' + model.month + '，含显存的配置记录 ' + entry.value,
    reason: '驱动只点明型号或形态。另列能核对显存容量的资料时间，两者均不能证明首次发布或交付。',
    refs: [...new Set([...model.refs, ...entry.refs])],
  }
})
export const timelineChanges: Change[] = Object.entries(records).map(([id, record]) => {
  const h800 = id.startsWith('h800-')
  const v100 = id === 'v100-pcie-16'
  return {
    id,
    date: timelineChecked,
    before: h800
      ? '系列销售年份 2023 记作变体公布年份'
      : v100
        ? '产品简报年份 2017 记作公布年份'
        : '缺少可核实的时间记录',
    after: record.month + ' 已有公开记录，首发日仍待核实',
    reason: v100
      ? '产品简报第 2 页给出首版文档日期，只用作 PCIe 16 GB 的公开记录。'
      : 'NVIDIA 对应版本的驱动资料已列出该型号和形态。仅用作排序参考，不能据此确定具体选件的首发或交付日期。',
    refs: record.refs,
  }
})

// Only named configurations with an explicit launch in manufacturer materials.
// Keep the date in each entry independent from announcement and retail availability.
const releasedProducts = [
  ['2016-04-05', ['p100-sxm'], ['p100-gtc', 'pas']],
  ['2017-05-10', ['v100-sxm-16'], ['v100-gtc', 'dv']],
  ['2018-09-12', ['t4'], ['t4-gtc', 't4d']],
  ['2020-05-14', ['a100-sxm-40'], ['a100-gtc', 'amp', 'aa1']],
  ['2020-09-01', ['rtx-3070', 'rtx-3080', 'rtx-3090'], ['d30']],
  ['2020-11-16', ['a100-sxm-80'], ['da80', 'a100-sc20']],
  ['2021-06-28', ['a100-pcie-80'], ['a100-80pcie-isc']],
  ['2022-03-22', ['h100-sxm', 'h100-pcie'], ['h100-gtc', 'hop']],
  ['2022-09-20', ['rtx-6000-ada'], ['ada-workstation', 'd6a']],
  ['2022-09-20', ['rtx-4090'], ['ada-gtc', 'd40']],
  ['2023-03-21', ['h100-nvl', 'l4'], ['dh1']],
  ['2023-11-13', ['h200-sxm'], ['h200-sc23', 'dh2']],
  ['2025-01-06', ['rtx-5090'], ['rtx-ces', 'd50']],
  [
    '2025-03-18',
    ['rtx-pro-5000', 'rtx-pro-5000-laptop', 'rtx-pro-6000', 'rtx-pro-6000-max-q', 'rtx-pro-6000-server'],
    ['pro-gtc', 'd5'],
  ],
  ['2026-01-05', ['rubin-gpu'], ['drj', 'rubin-ces']],
] as const
export const productReleases = new Map<string, { day: string; refs: string[] }>(
  releasedProducts.flatMap(([day, ids, sources]) =>
    ids.map((id) => [id, { day, refs: refs(...sources) }] as const),
  ),
)
