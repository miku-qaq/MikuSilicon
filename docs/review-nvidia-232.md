# NVIDIA 数据复核 · 2.3.2

本轮逐条检查 56 条记录，覆盖已填写的 54 项显存容量、50 项带宽和 49 项功耗。测试逐项检查这三类字段及显存类型、芯片、主机接口、互联和双向带宽能否追溯到具体来源。检查引用和阅读原文的范围分开统计。沿用的整机与第三方数据仍有各自的证据等级，未重新验证每条历史发布日期或实测峰值。

## 从原文确认的变更

- T4 带宽主值从 300 调整为 320 GB/s。[NVIDIA Ada 白皮书表 5](https://images.nvidia.com/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf#page=40) 将 T4 和 L4 的值并排写为 320 和 300 GB/s。T4 的早期数据表列 300，[产品页](https://www.nvidia.com/en-us/data-center/tesla-t4/) 列 320+。主值取有确定数值的新版表格，保留差异说明。未假定存在两种独立硬件版本。
- [Linux 驱动设备表](https://download.nvidia.com/XFree86/Linux-x86_64/580.95.05/README/supportedchips.html) 和 [GPU Admin Tools 区间](https://github.com/NVIDIA/gpu-admin-tools/blob/c515eb87eb4fbb2936075c40a6883612f486ab78/gpu/devid_chips.py) 共同支持 6 项芯片补录。按 PCI ID 对应为 T4（1EB8）TU104、A10（2236）和 RTX A5000（2231）GA102、RTX A4000（24B0）GA104、L40S（26B9）AD102、桌面 RTX 5090（2B85）GB202。计算能力继续使用原来独立的依据。
- [Pliops 第 3 页](https://pliops.com/wp-content/uploads/2025/05/Pliops-XDP-LightningAI-LLM-WHite-Paper-May-2025.pdf#page=3) 列出 8 张 H20-3e，每张 141 GB HBM3e。另用 [NVIDIA 虚拟化表](https://docs.nvidia.com/ai-enterprise/release-7/latest/infra-software/vgpu/features/nvswitch.html) 核实 H20 SXM5 的 96 GB 和 141 GB 两种容量，未从 H200 推算性能。
- 两种 P100 PCIe 结合数据表 Gen3 与应用指南第 21 页 ×16 记录主机接口。[RTX 4090 桌面规格](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090/) 列 PCIe 4.0。[Lenovo LP2263 表 2](https://lenovopress.lenovo.com/lp2263-thinksystem-nvidia-rtx-pro-6000-blackwell-server-edition-pcie-gen5-gpu) 列 RTX PRO 6000 服务器版 PCIe 5.0 ×16、752 个 Tensor Core 和 1597 GB/s。该选件允许将功耗上限调低至 450 W，默认上限仍记 600 W。

## 查证范围及分歧

- 阅读 P100、V100、A10、A30、A40、A100、RTX A 系列、Ada、RTX PRO 及 Hopper 的规格表或架构对照表。A100 40/80 GB 的 PCIe、SXM 四列独立核对。A800、H800 采用 Lenovo 对应选件列。[LP1813](https://lenovopress.lenovo.com/lp1813-thinksystem-nvidia-a800-pcie-gpu) 对 A800 80 GB 的 HBM2 与 HBM2E 写法不一致，仍保留具体类型空缺。
- [LP1732](https://lenovopress.lenovo.com/lp1732-thinksystem-nvidia-h100-pcie-gen5-gpu) 中 BUBB 订购表及列标题为 94 GB，容量单元格却写 90 GB。采用 [NVIDIA MIG 表](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/latest/supported-gpus.html) 的 94 GB，2.4 TB/s 和 700 W 仅在 Lenovo 选件说明中展示。
- [HGX 单 GPU 栏](https://www.nvidia.com/en-us/data-center/hgx/) 和 [Rubin 芯片说明](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/) 给出 288 GB HBM4、22 TB/s、3.6 TB/s NVLink。保留 NVL72 的独立带宽说明。Rubin CPX 128 GB GDDR7 和 Rubin Ultra 的规划分别记录。[GTC 2025 路线图第 26 页](https://images.nvidia.com/nvimages/gtc/pdf/GTC2025_Highlights_v2.pdf#page=26) 通过 NVIDIA 原文的检索摘录复核到 16S HBM4e，未核到量产模组。
- 以 [CUDA 编程指南表 36](https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html) 的输入类别对照库中 45 条 CC 7.5 及以上记录。测试只检验精度大类。单独的编码、块缩放模式与软件条件仍看各自指令和库文档。Rubin 的 INT8 250 TOPS 继续作为单独说明，表 36 未列 CC 10.7 的 INT8 矩阵输入。
