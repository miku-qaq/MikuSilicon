import type { Change, Source } from '../model'
import { refs } from './nvidiaCapabilities'

export const timelineChecked = '2026-12-29'

// A dated support list is evidence of public documentation, not a launch announcement.
const drivers = {
  a800: ['525.53', '2022-11', 'A800-SXM4-80GB（20F3）和 A800 80GB PCIe（20F5 / 1799）'],
  active: ['535.104.05', '2023-08', 'A800 40GB Active（20F6 / 180A），区别于 40GB PCIe（17A3）'],
  h20: ['550.54.14', '2024-02', 'H20（2329），容量另见 MIG 表'],
  h20xl: ['550.135', '2024-11', 'H20-3e（232C），容量另见 NIM 对照表'],
} as const

const slug = (driver: string) => driver.replaceAll('.', '-')
const meta = { org: 'NVIDIA', kind: '厂商资料', checked: timelineChecked }
export const timelineSources: Source[] = [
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
  'h100-sxm-94': { month: '2023-03', refs: refs('h100-94-record') },
  h20: listing(drivers.h20, 'mig'),
  'h20-141': listing(drivers.h20xl, 'h20-id'),
}

export const publicRecords: Partial<Record<string, { month: string; refs: string[] }>> = records
export const timelineChanges: Change[] = Object.entries(records).map(([id, record]) => ({
  id,
  date: timelineChecked,
  before: '缺少可核实的时间记录',
  after: record.month + ' 已有公开记录，首发日仍待核实',
  reason:
    'NVIDIA 对应版本的驱动资料已列出该型号和形态。仅用作排序参考，不能据此确定具体选件的首发或交付日期。',
  refs: record.refs,
}))
