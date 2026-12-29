import type { Change, Device } from '../model'
import { refs } from './nvidiaCapabilities'

// These product tables describe a particular board, not its whole GPU family.
// Use the table only for the fields read in it. Existing per-device sources win.
const board = (id: string) => ({
  memory: refs(id),
  memoryType: refs(id),
  bandwidth: refs(id),
  power: refs(id),
  bus: refs(id),
})
const interconnect = (id: string) => ({ link: refs(id), duplexGBs: refs(id) })
const linked = (id: string) => ({ ...board(id), ...interconnect(id) })
// LP1813 conflicts on HBM2 vs HBM2E. Neither board gets a specific memory type.
const a800 = {
  memory: refs('a8s'),
  bandwidth: refs('a8s'),
  power: refs('a8s'),
  bus: refs('a8s'),
  ...interconnect('a8s'),
}
const ga10 = { ...board('ga10'), chip: refs('ga10') }
const specs: Record<string, NonNullable<Device['evidence']>> = {
  'p100-sxm': {
    memory: refs('p100s'),
    memoryType: refs('p100s'),
    bandwidth: refs('p100s'),
    power: refs('pas'),
    chip: refs('pas'),
    bus: refs('pas'),
    ...interconnect('p100s'),
  },
  'p100-pcie-12': { ...board('p100'), bus: refs('p100', 'p100s'), chip: refs('pas') },
  'p100-pcie-16': { ...board('p100'), bus: refs('p100', 'p100s'), chip: refs('pas') },
  'titan-xp': board('txp'),
  'v100-sxm-16': { ...linked('v100'), chip: refs('v11') },
  'v100-sxm-32': { ...linked('v100'), chip: refs('v11') },
  'v100-pcie-16': { ...board('v100'), chip: refs('v11') },
  'v100-pcie-32': { ...board('v100'), chip: refs('v11') },
  t4: { ...board('t4'), bandwidth: refs('ge'), peaks: refs('ge') },
  'titan-rtx': { memory: refs('ga10'), memoryType: refs('ga10'), chip: refs('ga10') },
  'rtx-3070': ga10,
  'rtx-3080': ga10,
  'rtx-3090': { ...ga10, ...interconnect('ga10') },
  a10: board('a10'),
  a30: linked('a30'),
  a40: { ...linked('a40'), bus: refs('a40', 'ga10') },
  'rtx-a4000': board('a4000'),
  'rtx-a5000': linked('a5000'),
  'rtx-a6000': linked('a6000'),
  'a100-pcie-40': linked('a100'),
  'a100-sxm-40': linked('a100'),
  'a100-pcie-80': linked('a100'),
  'a100-sxm-80': linked('a100'),
  'a800-active': linked('a800'),
  'a800-sxm-80': { ...a800, duplexGBs: refs('bjcloud-202408', 'a8s') },
  'a800-pcie-80': a800,
  'rtx-4090': { ...board('ge'), bus: refs('rtx4090-spec'), chip: refs('ge') },
  'rtx-6000-ada': { ...board('ada6'), chip: refs('gb') },
  l4: { ...board('l4'), memoryType: refs('ge') },
  l40: { ...board('l40'), chip: refs('ge') },
  l40s: board('l40s'),
  'h100-sxm': { ...linked('h100'), memoryType: refs('hop') },
  'h100-pcie': { ...linked('hpc2'), bus: refs('hpc'), chip: refs('mig') },
  'h100-nvl': linked('h100'),
  'h100-sxm-94': { memory: refs('mig', 'h100-94-record'), chip: refs('mig') },
  'h800-pcie': linked('h8s'),
  'h800-nvl': linked('h8s'),
  'h200-sxm': linked('h200'),
  'h200-nvl': linked('h200'),
  'h20-141': { memory: refs('h20l', 'h20-id', 'h20-pliops'), memoryType: refs('h20-pliops') },
  b200: { memoryType: refs('hgxr'), link: refs('hgx'), bus: refs('bwgg') },
  'b300-dell': { link: refs('b3w') },
  'h800-sxm': { link: refs('h8xtra', 'bjcloud-202408'), duplexGBs: refs('bjcloud-202408') },
  h20: { link: refs('h20g') },
  'rtx-pro-5000-laptop': { memoryType: refs('prol'), bus: refs('prol') },
  'rubin-ultra': { memoryType: refs('xr') },
  b300: { memoryType: refs('hgxr'), bandwidth: refs('hgxr'), bus: refs('hgxr'), ...interconnect('hgx') },
  'rtx-5090': { memory: refs('g5090'), memoryType: refs('g5090'), power: refs('g5090'), bus: refs('g5090') },
  'rtx-pro-5000': board('p5'),
  'rtx-pro-5000-72': board('p5'),
  'rtx-pro-6000': { ...board('p6'), chip: refs('mig') },
  'rtx-pro-6000-max-q': { ...board('prom'), chip: refs('mig') },
  'rtx-pro-6000-server': { memoryType: refs('p6s'), chip: refs('mig'), bus: refs('p6s-lenovo') },
  'rubin-cpx': { memory: refs('rb'), memoryType: refs('rb') },
  'rubin-gpu': {
    memory: refs('hgx', 'rubi'),
    memoryType: refs('hgx', 'rubi'),
    bandwidth: refs('hgx', 'rubi'),
    bus: refs('rubi'),
    link: refs('hgx', 'rubi'),
    duplexGBs: refs('hgx', 'rubi'),
    peaks: refs('hgx'),
  },
}
export function boardEvidence(id: string) {
  return specs[id]
}

// These mappings identify the die only. They do not alter CC or vendor support.
export const chipRecords: Record<string, [string, string, string]> = {
  t4: ['TU104', '1EB8 / 12A2', '1E80–1EFF'],
  'rtx-a5000': ['GA102', '2231 / 147E', '2200–227F'],
  a10: ['GA102', '2236 / 1482', '2200–227F'],
  'rtx-a4000': ['GA104', '24B0 / 14AD', '2480–24FF'],
  l40s: ['AD102', '26B9 / 1851、18CF', '2680–26FF'],
  'rtx-5090': ['GB202', '2B85', '2B80–2BFF'],
}

export const changes232: Change[] = [
  {
    id: 'h800-sxm',
    date: '2026-12-29',
    before: 'NVLink 400 GB/s，带宽方向待核实',
    after: 'NVLink 双向 400 GB/s',
    reason: '北京超级云计算中心第 9 页单列 H800 SXM5 80 GB 的双向通信，和 A800 SXM4 分列。',
    refs: refs('bjcloud-202408', 'h8xtra'),
  },
  ...Object.entries(chipRecords).map(([id, [chip, dev, range]]) => ({
    id,
    date: '2026-12-29',
    before: '芯片型号待核实',
    after: chip,
    reason: '驱动中的设备 ' + dev + ' 落在 GPU Admin Tools 的 ' + range + ' 区间。',
    refs: refs('linux-ids', 'pci-chip'),
  })),
  {
    id: 't4',
    date: '2026-12-29',
    before: '300 GB/s',
    after: '320 GB/s',
    reason: 'Ada 白皮书表 5 分列 T4 与 L4 的确切带宽。保留 T4 早期数据表及网页的不同标注。',
    refs: refs('ge', 't4', 't4sp'),
  },
  {
    id: 'h20-141',
    date: '2026-12-29',
    before: '仅有 141 GB 容量',
    after: '141 GB HBM3e',
    reason: 'Pliops 的 H20-3e 部署配置列明每卡显存类型，SXM5 形态由 NVIDIA 另证。',
    refs: refs('h20-pliops', 'h20l', 'h20-id'),
  },
  ...['p100-pcie-16', 'p100-pcie-12'].map((id) => ({
    id,
    date: '2026-12-29',
    before: 'PCIe ×16',
    after: 'PCIe 3.0 ×16',
    reason: 'PCIe 版数据表列明 Gen3，应用指南补充通道数。',
    refs: refs('p100', 'p100s'),
  })),
  {
    id: 'rtx-4090',
    date: '2026-12-29',
    before: '主机接口待核实',
    after: 'PCIe 4.0',
    reason: 'NVIDIA 桌面型号规格页列出 PCI Express Gen 4。',
    refs: refs('rtx4090-spec'),
  },
  {
    id: 'rtx-pro-6000-server',
    date: '2026-12-29',
    before: '主机接口待核实',
    after: 'PCIe 5.0 ×16',
    reason: 'Lenovo 表 2 明列服务器版主机接口及该选件的功耗配置。',
    refs: refs('p6s-lenovo'),
  },
]

// A status is an observation about the SKU, not a claim to know its first release date.
// In particular, cloud instances and customer installations establish deployment only.
const observedStatuses: Record<string, [Device['status'], ...string[]]> = {
  b200: ['已部署', 'aws', 'hgxr'],
  b300: ['已发布', 'dbu', 'hgxr', 'mig'],
  'b300-dell': ['有公开记录', 'b3w', 'xe9785-a04'],
  'rtx-pro-6000-server': ['已上市', 'p6s'],
  'rubin-cpx': ['已公布', 'rb'],
  'rubin-ultra': ['路线图', 'xr'],
  b100: ['已公布', 'b100-gtc', 'b100-spec'],
  'h100-sxm-94': ['有公开记录', 'mig', 'h100-94-record', 'hpc2'],
  'h200-nvl': ['已发布', 'h2n', 'h200'],
  h20: ['已上市', 'h20m', 'h20d', 'mig'],
  'h20-141': ['已部署', 'h20-pliops', 'h20-id', 'h20l'],
  'h800-sxm': ['已部署', 'bjcloud-202408', 'h800-sxm-record'],
  // Lenovo documents the orderable options and their subsequent withdrawal.
  'h800-pcie': ['已发布', 'h8s', 'h800-pcie-record'],
  'h800-nvl': ['已发布', 'h8s'],
  'a800-sxm-80': ['已发布', 'a8s'],
  'a800-pcie-80': ['已发布', 'a8s'],
  'a800-active': ['已发布', 'a800', 'chips-535-104-05'],
  l40s: ['已发布', 'dl4', 'l40s'],
  l40: ['已发布', 'dl', 'l40'],
  'a100-pcie-40': ['已发布', 'aa1', 'a100'],
  a30: ['已发布', 'a10-a30-gtc', 'a30'],
  a10: ['已发布', 'a10-a30-gtc', 'a10'],
  a40: ['已发布', 'a40', 'ga10', 'dtxl'],
  'rtx-a4000': ['已发布', 'rtx-amp-ann', 'a4000'],
  'rtx-a5000': ['已发布', 'rtx-amp-ann', 'a5000'],
  'titan-rtx': ['已发布', 'd-titan-rtx'],
  'v100-sxm-32': ['已发布', 'v32a', 'v100'],
  'v100-pcie-32': ['已发布', 'v32a', 'v100'],
  'v100-pcie-16': ['已发布', 'vpc', 'v100'],
  'p100-pcie-12': ['已发布', 'p100pci', 'p100'],
  'p100-pcie-16': ['已发布', 'p100pci', 'p100'],
}

export function statusEvidence(
  id: string,
  status: Device['status'],
  evidence: NonNullable<Device['evidence']>,
) {
  const observation = observedStatuses[id]
  if (observation && status === observation[0]) return refs(...observation.slice(1))
  if (status === '已上市' && evidence.launch?.length) return evidence.launch
  if (status === '已发布' && evidence.released?.length) return evidence.released
  throw new Error('NVIDIA 缺少对应状态的依据 ' + id + ' ' + status)
}

const statusChanges: [string, Device['status'], string][] = [
  ['b200', '已上市', 'AWS 的 P6-B200 实例已可用，云服务部署与单独板卡上市时间分开。'],
  ['b300', '已上市', 'NVIDIA 发布 HGX B300，参考配置为每 GPU 288 GB。未将其他容量的销售证据移用于该项。'],
  ['b300-dell', '已发布', 'Dell 的 XE9785 资料列出 270 GB 选件，未单列这一容量的正式发布事件。'],
  ['h100-sxm-94', '已发布', 'MIG 和固件表记录 94 GB 的 SXM5 配置，未证实该配置的正式发布事件。'],
  ['h20-141', '已公布', 'Pliops 的测试平台使用八张 H20-3e 141 GB。'],
  ['h800-sxm', '已发布', '北京超级云计算中心的配置清单明确列出八卡 H800 SXM5 80 GB 节点。'],
]
for (const [id, before, reason] of statusChanges) {
  const [after, ...proof] = observedStatuses[id]
  changes232.push({ id, before, after, date: '2026-12-29', reason, refs: refs(...proof) })
}
