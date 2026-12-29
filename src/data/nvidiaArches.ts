import type { Arch } from '../model'
import { f, refs } from './nvidiaCapabilities'
const vendor = 'NVIDIA'

export const arches: Arch[] = [
  {
    id: 'pascal',
    vendor,
    name: 'Pascal',
    date: '2014-03-25',
    summary:
      'Pascal 在同代产品中采取两条路线。GP100 把双精度、半精度与 HBM2 放到高性能计算中心，GP102 则面向大规模图形和通用并行计算。',
    units: 'GP100 每个 SM 有 64 个 FP32 与 32 个 FP64 CUDA 核心，尚无 Tensor Core。',
    isa: 'GP100 的 sm_60 提供成对 FP16 运算。TITAN Xp 目标为 sm_61，不套用 P100 的半精度吞吐。',
    memory: 'P100 的 HBM2 容量、通道和总带宽随版本变化，16 GB 版可达 732 GB/s。',
    link: 'P100 SXM2 配置 NVLink，PCIe 版不列该链路。',
    change: '相对 Maxwell Tesla M40 的 GDDR5，P100 SXM2 改用 HBM2。标称带宽从 288 升至 732 GB/s。',
    notes: [
      f('预告与发布', '2014 年披露 Pascal 和 NVLink 路线。2016 年公开 GP100 技术细节。', 'pdate', 'pas'),
    ],
    refs: refs('pdate', 'pas', 'legacy', 'txp', 'dp'),
  },
  {
    id: 'volta',
    vendor,
    name: 'Volta',
    date: '2017-05-10',
    previous: 'pascal',
    summary:
      'Volta 首次把 Tensor Core 带到 Tesla。混合精度矩阵计算可以使用半精度乘数，累加结果保存在单精度寄存器中。',
    units: 'V100 启用 80 个 SM、640 个 Tensor Core。GV100 完整芯片的 84 个 SM 不能直接当作 V100 的规格。',
    isa: 'sm_70，warp 协同执行半精度矩阵指令。独立线程调度改变了对 warp 内隐式同步的依赖。',
    memory: '每 SM 的统一缓存池为 128 KB，V100 配有 6 MB L2 和 HBM2。',
    link: 'SXM2 版 NVLink 聚合带宽 300 GB/s。DGX-2 还使用 NVSwitch 交换结构。',
    change: '相对 P100 新增矩阵乘加单元。对比同为 16 GB 的 SXM2 版本，显存带宽由 732 提高到 900 GB/s。',
    refs: refs('dv', 'v11', 'v100', 'v32a', 'pas', 'amp', 'ptx'),
  },
  {
    id: 'turing',
    vendor,
    name: 'Turing',
    date: '2018-08-13',
    previous: 'volta',
    summary: 'Turing 在通用 SM 和矩阵单元之外加入光线追踪单元。推理场景可用更窄的整数乘数，减少权重读写。',
    units: '第二代 Tensor Core。不同定位产品的 RT 与矩阵资源分配应查具体芯片。',
    isa: 'sm_75，mma 有独立的 8 位、4 位整数输入路径，结果累加到 32 位整数。',
    memory: '统一缓存 96 KB/SM，共享内存可配置 32 或 64 KB。T4 采用 GDDR6。',
    link: 'T4 从 PCIe 接入。高端图形产品的桥接能力另查对应板卡。',
    change: '相对 Volta 半精度矩阵路径，加入 INT8 和 INT4，适合能控制校准误差的量化推理。',
    refs: refs('tdate', 'tur', 't4d', 't4', 'ge', 'regs', 'ptx'),
  },
  {
    id: 'ampere',
    vendor,
    name: 'Ampere',
    date: '2020-05-14',
    previous: 'turing',
    summary:
      'Ampere 增加 TF32、BF16 与结构化稀疏加速。数据中心 GA100 和工作站 GA102 的指令与矩阵吞吐并不完全相同。',
    units: '第三代 Tensor Core。A100 的 GA100 配置 108 个 SM，RTX A6000 的 GA102 启用 84 个 SM。',
    isa: 'GA100 的 sm_80 有 FP64 Tensor 指令硬件加速，GA102 的 sm_86 不列此加速。二者均可使用 BF16 与 TF32。',
    memory: 'GA100 的每 SM 统一缓存池为 192 KB，GA102 为 128 KB。A100 上的异步复制可绕过寄存器搬运数据。',
    link: 'A100 SXM 经 HGX 连接 NVLink，RTX A6000 可用双卡桥接。链路代际相同仍有端口数量差异。',
    change: '相对 Turing 新增 TF32 乘数和 BF16 矩阵乘加。2:4 稀疏模式要求特定零值结构与元数据。',
    notes: [
      f(
        '搬运下一块数据',
        'A100 执行 cp.async 时，数据从全局内存直接进入共享内存，中途不需要用寄存器暂存。当前块的乘加与下一块的取数可以重叠。',
        'amp',
        'ptx',
      ),
      f(
        '确认数据可用',
        '线程用 cp.async.commit_group 提交一批复制，cp.async.wait_group 0 等到本线程先前提交的各组完成。跨线程消费还要安排同步，不能只凭发起了异步复制就开始读。',
        'ptx',
        'amp',
      ),
    ],
    refs: refs('amp', 'ga10', 'a100', 'a6000', 'regs', 'ptx', 'cc'),
  },
  {
    id: 'ada',
    vendor,
    name: 'Ada Lovelace',
    aliases: ['Ada', '艾达'],
    date: '2022-09-20',
    previous: 'ampere',
    summary:
      'Ada 延续图形与 AI 共用计算资源的路线。AD102 在第四代 Tensor Core 中引入 FP8，并大幅扩充了 L2 缓存。',
    units: 'RTX 4090 启用 128 个 SM 和 512 个 Tensor Core。L40 与 RTX 6000 Ada 则启用 142 个 SM。',
    isa: 'sm_89 的矩阵指令支持 E4M3 与 E5M2。输入编码与累加类型要同时核对。',
    memory: 'RTX 4090 的 L2 为 72 MB，L40 为 96 MB。板卡采用不同的 GDDR6 / GDDR6X 和速率。',
    link: 'L40 与 L40S 走 PCIe 4.0。L40S 产品页明确无 NVLink。',
    change:
      '与 RTX 3090 Ti 相比，RTX 4090 的显存带宽同为 1008 GB/s，L2 从 6 MB 增至 72 MB，新增 FP8 矩阵计算。',
    notes: [
      f(
        '同代芯片差异',
        'L4 的 AD104 启用 58 个 SM，每个 SM 配 128 个 CUDA Core 和 4 个第四代 Tensor Core。它保留 49,152 KB L2 缓存，并在单槽卡上集成两套编码器和四套视频解码器。',
        'ge',
      ),
      f(
        '读取峰值表',
        '在桌面 RTX 4090 上，FP8 输入的稠密矩阵峰值随累加器变化。FP16 累加为 660.6 TFLOP/s，FP32 累加为 330.3 TFLOP/s。比较前还要确认稀疏脚注。',
        'ge',
      ),
    ],
    refs: refs('ge', 'gb', 'd40', 'l40', 'l40s', 'regs', 'ptx'),
  },
  {
    id: 'hopper',
    vendor,
    name: 'Hopper',
    aliases: ['霍珀'],
    date: '2022-03-22',
    previous: 'ampere',
    summary:
      'Hopper 把 FP8 矩阵乘法、异步张量搬运和跨线程块协作结合起来。Transformer Engine 可依据张量动态范围选择缩放因子和精度。',
    units: '第四代 Tensor Core，GH100 完整设计有 144 个 SM，H100 80 GB SXM5 和 PCIe 分别启用 132 和 114 个。',
    isa: 'sm_90 支持 E4M3 / E5M2。架构专用的 wgmma 需相应目标。常规块量化不代表支持 OCP MX 格式。',
    memory:
      'H100 每 SM 的统一缓存池为 256 KB。TMA 负责异步多维张量搬运。H200 的 HBM3e 将带宽提高到 4.8 TB/s。',
    link: 'H100 SXM 通过第四代 NVLink 提供 900 GB/s 双向聚合。跨节点拓扑由配套交换机与网络决定。',
    change:
      '沿数据中心路线对比 A100，H100 新增 FP8 矩阵输入、TMA 和线程块集群。实际收益取决于内核能否让数据供应跟上计算。',
    notes: [
      f(
        'TMA 张量搬运',
        '用描述符指定张量维度、布局和块坐标，硬件完成地址计算与搬运。TMA 支持 1 至 5 维张量，可以从全局内存取块到共享内存，也能反向写回。',
        'hop',
      ),
      f(
        'WGMMA 读写位置',
        '在 sm_90a 的 wgmma.mma_async 路径中，B 从共享内存读，A 可来自共享内存或寄存器，累加结果 D 分布在参与线程的寄存器中。消费结果前要提交异步组并等待完成。',
        'ptx',
      ),
    ],
    refs: refs('hop', 'h100', 'h200', 'regs', 'ptx', 'te'),
  },
  {
    id: 'blackwell',
    vendor,
    name: 'Blackwell',
    aliases: ['Blackwell Ultra', '布莱克韦尔'],
    date: '2024-03-18',
    previous: 'hopper',
    summary:
      'Blackwell 的低比特矩阵指令可直接使用块级缩放因子。数据中心 B200 和专业工作站 RTX PRO 5000 都能处理 NVFP4，执行路径、内存系统和训练库支持却有显著差异。',
    units:
      '第五代 Tensor Core。GB100 的双裸片经 NV-HBI 互联，GB202 则用于工作站等产品。Ultra 的 GB110 采用独立目标。',
    isa: 'B200 为 CC 10.0，B300 为 10.3，RTX PRO 桌面版为 12.0。前两者用 tcgen05.mma，后者用 warp 级 mma.sync。版本号没有速度排序意义。',
    memory: 'B200 的统一缓存池为 256 KB/SM，RTX PRO 5000 为 128 KB/SM。前者用 HBM3e，后者用 GDDR7。',
    link: 'HGX B200 / B300 通过 NVLink 5 接入交换网络，每 GPU 1.8 TB/s 双向聚合。不要把 HGX 互联移植到桌面卡。',
    change:
      '相对 Hopper 的 FP8 乘法，Blackwell 增加 FP6、FP4 及分块缩放。NVFP4 每 16 个元素共享一个 E4M3 缩放因子，MXFP4 每 32 个元素共享一个 E8M0 缩放因子。',
    notes: [
      f(
        '训练框架',
        'CC 12.0 可单独调用 MXFP8 TN 内核，TE 2.22 全布局配方仍受限。NVFP4 软件随机舍入和 RHT 已有实现，支持表仍标为部分支持。',
        'te',
        'te-layout',
        'lt-tn',
        'te-sr',
        'te-rel',
        'cut',
      ),
      f(
        '数据中心矩阵路径',
        '在 B200 的常规 tcgen05.mma 路径中，一个线程即可发起整次运算。A 可放在张量内存或共享内存，B 通过共享内存描述符读取，累加与结果矩阵 D 位于张量内存。',
        'cc',
        'ptx',
      ),
      f(
        '线程块协作',
        'cta_group::1 使用当前线程块的张量内存，cta_group::2 还会使用配对线程块的张量内存。两种模式对布局各有要求。RTX PRO 的 sm_120a 矩阵指令需另查。',
        'ptx',
        'cc',
      ),
      f(
        '如何读取 FP4',
        'f8f6f4 不使用块级缩放因子，mxf4 和 mxf4nvf4 则使用块级缩放因子。三者各有独立的输入布局和累加条件。',
        'ptx',
      ),
    ],
    refs: refs('dbb', 'gb', 'bwu', 'cc', 'mig', 'regs', 'ptx', 'hgx', 'nvfp'),
  },
  {
    id: 'rubin',
    vendor,
    name: 'Rubin',
    aliases: ['Vera Rubin', 'Rubin Ultra'],
    date: '2024-06-02',
    previous: 'blackwell',
    summary:
      'Rubin GPU 与 Vera CPU、交换芯片和网络组件构成平台。GPU 本身的算力、整机吞吐和推理预填充专用的 Rubin CPX 应分开阅读。',
    units:
      'Rubin GPU 由两个计算裸片组成，公开配置包含 224 个 SM、896 个 Tensor Core 和第三代 Transformer Engine。',
    isa: 'VR NVL72 列于 CC 10.7。PTX 9.5 为特定 tcgen05.mma 形态扩充 K 维，须逐一核查 sm_107a / sm_107f。',
    memory: '288 GB HBM4，标称最高 22 TB/s。超大共享内存配置需显式启用。',
    link: '芯片技术文档列 NVLink 6 最高 3.6 TB/s。NVL72 平台页面列 3 TB/s，平台配置与芯片上限分开使用。',
    change: '与 HGX B200 的 8 TB/s 对比，Rubin 单 GPU 的峰值显存带宽上限为其 2.75 倍。该倍率只描述内存带宽。',
    notes: [
      f(
        '公布与交付',
        '2024 年 6 月首度公开路线，2026 年 1 月正式介绍 Vera Rubin 平台。2026 年 11 月财报确认 NVL72 已交付，没有在此推断首批交付日。',
        'drj',
        'drs2',
      ),
      f(
        '后续路线',
        'GTC 2025 路线图还列出 Rubin Ultra 与 Feynman。此处仅记录规划，未按已交付 GPU 建档。',
        'xr',
      ),
    ],
    refs: refs('ruba', 'drj', 'rubi', 'cc', 'rubcc', 'ptx', 'regs', 'hgx', 'hgxr', 'nvlink', 'rb'),
  },
  {
    id: 'feynman',
    vendor,
    name: 'Feynman',
    aliases: ['费曼'],
    date: '2025',
    previous: 'rubin',
    summary:
      'NVIDIA 在 GTC 2025 路线图中列出 Rubin 之后的 Feynman，并在 GTC 2026 补充平台设计。时间线标示路线首次公开的年份，不代表 GPU 供货。',
    units: 'GTC 2026 描述了 Rosa CPU 和 LP40 LPU。具体 GPU 计算单元、Tensor Core 代际与启用数量仍待核。',
    isa: '本次查到的平台预告未列出计算能力号、PTX 目标或矩阵输入编码。',
    memory: 'GTC 2025 路线图只写下一代 HBM，未在该栏给出单 GPU 容量或带宽。',
    link: '规划中的 Kyber 支持铜互联和共封装光学。系统网络另涉及 BlueField-5 与 CX10。',
    change: '相较 Vera Rubin，后续平台公开了新的配套 CPU Rosa。尚无同口径的 GPU 规格足以计算代际吞吐倍率。',
    notes: [
      f(
        '路线图修订',
        '2025 年图表沿用 Vera，2026 年厂商明确介绍 Rosa。采用较新的配套 CPU 信息，同时保留旧图供追溯。',
        'xr',
        'feynman',
      ),
    ],
    refs: refs('xr', 'feynman'),
  },
]
