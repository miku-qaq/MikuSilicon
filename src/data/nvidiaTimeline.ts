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
export const timelineSources: Source[] = [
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

export const publicRecords: Partial<Record<string, { month: string; refs: string[] }>> = records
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
