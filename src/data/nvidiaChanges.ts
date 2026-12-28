import type { Change } from '../model'
import { checked } from './nvidiaSources'
import { refs } from './nvidiaCapabilities'

export const changes: Change[] = [
  {
    id: 'b100',
    date: checked,
    before: '只有 AWS 公告和现行 HGX 交付对照',
    after: '补录 HGX B100 初步规格中的单 GPU 精度目标',
    reason: '历史简报表 3 明确标为初步值，保留已公布状态，不将目标当作实售卡峰值。',
    refs: refs('b100-spec', 'b100a', 'hgx'),
  },
  {
    id: 'b200',
    date: checked,
    before: 'HGX B200 数据表按八卡系统公布峰值',
    after: '单 GPU 稠密 FP16 等价值为 2250 TFLOP/s',
    reason: '原表 36 PFLOP/s 有稀疏脚注，先除以 8 再按厂商脚注除以 2。',
    refs: refs('hgx', 'bwgg'),
  },
  {
    id: 'rtx-pro-5000',
    date: checked,
    before: '桌面产品只按 48 GB 列示',
    after: '48 / 72 GB 桌面版与 24 GB 移动版分别建档',
    reason: '更新版规格表和独立上市公告确认容量差异，移动产品另有功耗区间。',
    refs: refs('p5', 'd5b', 'prol'),
  },
  {
    id: 'rtx-pro-5000',
    date: checked,
    before: 'Blackwell 调优指南将 CC 12.0 的共享内存列为 128 KB/SM',
    after: '统一缓存池 128 KB，共享内存上限 100 KB，单块上限 99 KB',
    reason: '采用 CUDA Programming Guide 的资源表和可选配置列表，避免把整个缓存池计为共享内存。',
    refs: refs('btg', 'regs'),
  },
  {
    id: 'h200-sxm',
    date: checked,
    before: 'H200 网页 INT8 行使用 TFLOPS',
    after: '整数单位规范为 TOPS',
    reason: '整数峰值沿用原表数字并保留稀疏条件，和浮点峰值分组。',
    refs: refs('h200'),
  },
]
