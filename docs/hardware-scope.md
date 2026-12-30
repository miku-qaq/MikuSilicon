# 八家厂商的硬件记录范围

v2.4.0 共 109 条非海光记录。新增的 Atlas 150 单列 84 GB 配置，精度限制和 B300 的多份显存规格见[型号核查](vendor240.md)。

v2.3.2 覆盖 108 条非海光记录。新增 [Atlas 950 液冷超节点](https://www.hiascend.com/hardware/cluster) 的 950DT 每颗 96 GB。详见 [NVIDIA](review-nvidia-232.md)、[AMD 与 Intel](review-amdintel-232.md) 和 [华为等五家厂商](review-cn-232.md) 的逐项核对。

v2.3.0 按设备 ID 复核海光以外的 107 条记录，检查公开资料说的是哪一层硬件，以及参数能否用于该条记录。下表按证据相同的型号分组。链接用于核对配置边界，逐字段的来源保留在数据库中。本次没有实测硬件，也没有重新验证每一种指令。

| 厂商 | 具体配置 | 芯片 | 预告与规划 | 系列概览 | 合计 |
| --- | ---: | ---: | ---: | ---: | ---: |
| NVIDIA | 52 | 1 | 3 | 0 | 56 |
| 华为 | 11 | 4 | 4 | 0 | 19 |
| AMD | 15 | 0 | 3 | 0 | 18 |
| Intel | 3 | 0 | 0 | 0 | 3 |
| 寒武纪 | 2 | 0 | 0 | 0 | 2 |
| 壁仞 | 1 | 0 | 0 | 1 | 2 |
| 燧原 | 5 | 0 | 0 | 0 | 5 |
| 摩尔线程 | 2 | 0 | 0 | 0 | 2 |
| 合计 | 91 | 5 | 10 | 1 | 107 |

主表收录具体配置和芯片。具体配置包括有独立资料的板卡、模组、APU 与部署实例，不能据此推定已量产或零售。芯片上限只适用于该芯片。预告与规划单独查看。系列和代际资料归入架构概览。同一型号可能有多个配置或厂商口径，记录数不能用来推算独立芯片数量。

## NVIDIA

| 记录 | 核对结果与依据 |
| --- | --- |
| `rubin-gpu` | 芯片。[HGX 单 GPU 规格](https://www.nvidia.com/en-us/data-center/hgx/)列 288 GB HBM4 和 22 TB/s，不能把机架总量登记为单 GPU 参数。 |
| `rubin-cpx`、`rubin-ultra`、`b100` | 预告与规划。[CPX 公告](https://nvidianews.nvidia.com/news/nvidia-unveils-rubin-cpx-a-new-class-of-gpu-designed-for-massive-context-inference)单列 128 GB GDDR7，预计供应时间单独看待。[Rubin Ultra 路线图](https://images.nvidia.com/nvimages/gtc/pdf/GTC2025_Highlights_v2.pdf#page=26)和 [B100 早期规格](https://catalogone.com/wp-content/uploads/2024/06/NVIDIA-Blackwell-Technical-Brief.pdf#page=19)中的规划数值不计入量产峰值。 |
| `b200`、`b300`、`b300-dell` | [HGX 表 1、2](https://docs.nvidia.com/reference-architectures/hgx-ai-factory/components)按单 GPU 记 B200 180 GB、B300 288 GB。[Dell XE9785 产品页](https://www.dell.com/en-gb/shop/ipovw/poweredge-xe9785)列 270 GB，[同机型安装手册](https://www.dell.com/support/manuals/en-au/poweredge-xe9785/xe9785_ism/gpu-specifications?guid=guid-d83763c6-5e2b-4c7f-9543-488455f7e908&lang=en-us)列 288 GB。保留来源分歧，未证实为不同芯片，不向 Dell 记录复制峰值。 |
| `rtx-pro-5000`、`rtx-pro-5000-72`、`rtx-pro-5000-laptop` | [工作站版](https://gcp-cdnx.nvidia.com/content/dam/en-zz/Solutions/products/workstations/professional-desktop-gpus/rtx-pro-5000-blackwell/workstation-datasheet-blackwell-rtx-pro-5000-5488550-nvidia.pdf#page=3)分 48 和 72 GB。[移动版](https://gcp-cdnx.nvidia.com/en-sg/products/workstations/professional-laptops/compare/)为 24 GB，175 W 是配置上限，具体笔记本另查。 |
| `rtx-pro-6000`、`rtx-pro-6000-max-q`、`rtx-pro-6000-server` | [工作站与 Max-Q 版](https://www.nvidia.com/content/dam/en-zz/Solutions/design-visualization/quadro-product-literature/NVIDIA-RTX-Blackwell-PRO-GPU-Architecture-v1.0.pdf#page=8)同为 96 GB，功耗分别为 600 与 300 W。[服务器版](https://www.nvidia.com/en-us/data-center/rtx-pro-6000-blackwell-server-edition/)带宽按自身规格列 1597 GB/s。 |
| `rtx-5090` | [桌面版产品页](https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/)对应 32 GB，不推到同名移动产品。 |
| `h100-sxm`、`h100-pcie`、`h100-nvl`、`h100-sxm-94` | [H100 产品页](https://www.nvidia.com/en-eu/data-center/h100/)、[PCIe 简报](https://www.nvidia.com/content/dam/en-zz/Solutions/gtcs22/data-center/h100/PB-11133-001_v01.pdf#page=8)和 [MIG 支持表](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/latest/supported-gpus.html)分别核对形态。SXM5 有 80 与 94 GB 两档。94 GB SXM5 的功耗、带宽和峰值留空，不能照用同容量的 NVL PCIe 规格。 |
| `h200-sxm`、`h200-nvl` | [H200 对照表](https://www.nvidia.com/en-us/data-center/h200/)列出两款 141 GB 产品。SXM 和 NVL 的功耗上限分别为 700 与 600 W。 |
| `h20`、`h20-141`、`h800-sxm`、`h800-pcie`、`h800-nvl` | 按 [NVIDIA 虚拟化支持表](https://docs.nvidia.com/ai-enterprise/release-4/latest/infra-software/vgpu/features.html)和 [H20 的部署资料](https://docs.nvidia.com/nim/large-language-models/1.13.0/supported-models.html)区分 H20 的 96 与 141 GB 档。[联想 H800 表 1、2](https://lenovopress.lenovo.com/lp1814-thinksystem-nvidia-h800-pcie-gen5-gpu)的 PCIe 80 GB 和 NVL 94 GB 与 SXM5 80 GB 分开。 |
| `l40s`、`l40`、`l4`、`rtx-6000-ada`、`rtx-4090` | [Ada 白皮书](https://images.nvidia.com/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf#page=30)、[L40S](https://www.nvidia.com/en-gb/data-center/l40s/)、[RTX 6000 Ada](https://www.nvidia.com/content/dam/en-zz/Solutions/design-visualization/rtx-6000/proviz-print-rtx6000-datasheet-web-2504660.pdf#page=2)分产品核对。L40S、L40 和工作站 RTX 6000 Ada 都有 48 GB，不能共用功耗与峰值。 |
| `a100-sxm-80`、`a100-pcie-80`、`a100-sxm-40`、`a100-pcie-40` | [A100 规格表](https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a100/pdf/nvidia-a100-datasheet-us-nvidia-1758950-r4-web.pdf#page=1)按 SXM4、PCIe 与 40、80 GB 的组合分四条。仅 PCIe 接口就有 250 和 300 W 两档。 |
| `a800-sxm-80`、`a800-pcie-80`、`a800-active` | [联想 A800 表 1、2](https://lenovopress.lenovo.com/lp1813-thinksystem-nvidia-a800-pcie-gpu)中的 500 W 限于 BVZX 水冷 HGX 配置，PCIe 80 GB 列 300 W。[40 GB Active](https://www.nvidia.com/content/dam/en-zz/Solutions/design-visualization/quadro-product-literature/proviz-a800-40gb-datasheet-nvidia-2819988-r5-web.pdf#page=2)为 240 W。 |
| `a30`、`a10`、`a40`、`rtx-a6000`、`rtx-a4000`、`rtx-a5000` | 按 [A30](https://gcp-cdnx.nvidia.com/content/dam/en-zz/Solutions/data-center/products/a30-gpu/pdf/a30-datasheet.pdf#page=1)、[A10](https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a10/pdf/datasheet-new/nvidia-a10-datasheet.pdf#page=1)、[A40](https://images.nvidia.com/content/Solutions/data-center/a40/nvidia-a40-datasheet.pdf#page=1)、[RTX A6000](https://www.nvidia.com/content/dam/en-zz/Solutions/design-visualization/quadro-product-literature/proviz-print-nvidia-rtx-a6000-datasheet-us-nvidia-1454980-r9-web%20%281%29.pdf#page=1)、[A4000](https://www.nvidia.com/content/dam/en-zz/Solutions/gtcs21/rtx-a4000/nvidia-rtx-a4000-datasheet.pdf#page=1)、[A5000](https://www.nvidia.com/content/dam/en-zz/ja/Solutions/design-visualization/documents/nvidia-rtx-a5000-datasheet-apr21-jp.pdf#page=1)分别记录。数据中心卡和工作站卡即使同为 24 或 48 GB，也各用本型号参数。 |
| `rtx-3070`、`rtx-3080`、`rtx-3090`、`titan-rtx`、`t4`、`titan-xp` | [GA102 白皮书](https://www.nvidia.com/content/PDF/nvidia-ampere-ga-102-gpu-architecture-whitepaper-v2.1.pdf#page=15)按表内列名区分 RTX 30 创始版与 TITAN RTX。[T4](https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/tesla-t4/t4-tensor-core-datasheet-951643.pdf#page=1) 和 [TITAN Xp](https://www.nvidia.com/content/nvidiaGDC/zz/en_ZZ/geforce/products/10series/titan-xp.html)按各自板卡留档。 |
| `v100-sxm-32`、`v100-sxm-16`、`v100-pcie-32`、`v100-pcie-16` | [V100 规格表](https://images.nvidia.com/content/technologies/volta/pdf/tesla-volta-v100-datasheet-letter-fnl-web.pdf#page=1)区分 16 和 32 GB。PCIe 为 250 W，SXM2 为 300 W。精度行可以合并展示，底层保留四条记录。 |
| `p100-sxm`、`p100-pcie-16`、`p100-pcie-12` | [Pascal 产品表](https://developer.nvidia.com/blog/inside-pascal/)区分 SXM2 与 PCIe。PCIe 12 GB 和 16 GB 的带宽分别为 549 与 732 GB/s。 |

## 华为

| 记录 | 核对结果与依据 |
| --- | --- |
| `ascend-950pr`、`ascend-950dt`、`atlas-350` | [昇腾 950 白皮书](https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf)列 PR 和 DT 芯片上限分别为 128 和 144 GB。[Atlas 350 规格](https://www.hiascend.com/zh/hardware/accelerator-card)给出该卡实际配置 112 GB，按具体配置录入。 |
| `ascend-910c`、`ascend-910b1`、`ascend-910b2`、`ascend-910b3`、`ascend-910b4` | [CloudMatrix384](https://arxiv.org/pdf/2506.12708v1)的 128 GB 对应一个双芯粒 910C 封装。[MindVL](https://arxiv.org/pdf/2509.11662v3#page=15)记录 B1、B2 各 64 GB，[DualMap](https://arxiv.org/pdf/2602.06502)记录 B3 为 64 GB、B4 为 32 GB。均限于相应部署。 |
| `ascend-910`、`ascend-310` | 按 [华为技术资料](https://www-file.huawei.com/admin/asset/v1/pro/view/6ca306adab0a4852bacffce25f5573ec.pdf)和 [全联接大会演讲](https://www-file.huawei.com/dam/asset/view/40da12f818bb4804b997d263b6b4d20a.pdf#page=8)记初代 SoC。后续推理模组的容量不回填给 310。 |
| `ascend-310p`、`ascend-310b-12g-20t`、`ascend-310b-8g-20t`、`ascend-310b-4g-20t`、`ascend-310b-4g-8t` | [Atlas 300I Pro](https://e.huawei.com/cn/products/computing/ascend/atlas-300-ai)为 24 GB。[Atlas 200I A2 用户指南表 3-1](https://www.hiascend.com/doc_center/source/zh/Atlas%20200I%20A2/24.1.RC3/intro/userguide/Atlas%20200I%20A2%20%E5%8A%A0%E9%80%9F%E6%A8%A1%E5%9D%97%20%E7%94%A8%E6%88%B7%E6%8C%87%E5%8D%97.pdf#page=12)列四款模组，其中两个 4 GB 版本分别为 20 和 8 TOPS。 |
| `ascend-960dt`、`ascend-960pr`、`ascend-970`、`ascend-980` | [华为规划](https://www.huawei.com/cn/news/2026/9/hc-wang-keynote)区分 960DT 和 960PR 的预计就绪时间。四项均按规划留档，未将超节点总量填入单卡字段。 |

## AMD

| 记录 | 核对结果与依据 |
| --- | --- |
| `mi430x`、`mi440x`、`mi500` | [MI430X](https://www.amd.com/en/products/accelerators/instinct/mi400/mi430x.html)含工程预估。[CES 公告](https://ir.amd.com/news-events/press-releases/detail/1272/amd-and-its-partners-share-their-vision-for-ai-everywhere-for-everyone-at-ces-2026)分别介绍 MI440X 企业平台和 MI500 路线图。三者不继承已公布量产模块的参数。 |
| `mi450x`、`mi455x` | [MI450X](https://www.amd.com/en/products/accelerators/instinct/mi400/mi450x.html) 与 [MI455X](https://www.amd.com/en/products/accelerators/instinct/mi400/mi455x.html) 按 EAM 模组分别列 288 与 432 GB，不取整柜容量。 |
| `mi350p`、`mi350x`、`mi355x` | [MI350P](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350p.html) 是 144 GB PCIe 板卡。[MI350X](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350x.html) 和 [MI355X](https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html) 为 288 GB OAM，功耗分别为 1000 和 1400 W。 |
| `mi300a`、`mi300x`、`mi325x` | [MI300A 验收指南](https://instinct.docs.amd.com/projects/system-acceptance/en/latest/gpus/mi300a.html)中的 128 GB 是 SH5 APU 的 CPU 与 GPU 共享内存。[MI300X](https://www.amd.com/en/products/accelerators/instinct/mi300/mi300x.html) 与 [MI325X](https://www.amd.com/en/products/accelerators/instinct/mi300/mi325x.html) 按各自 OAM 规格列 192 和 256 GB。 |
| `mi60`、`mi100`、`mi250x` | [MI60](https://ir.amd.com/news-events/press-releases/detail/859/amd-unveils-worlds-first-7nm-datacenter-gpus----powering-the-next-era-of-artificial-intelligence-cloud-computing-and-high-performance-computing-hpc) 与 [MI100](https://www.amd.com/en/products/accelerators/instinct/mi100.html) 为 PCIe 32 GB 配置，[MI250X](https://www.amd.com/en/products/accelerators/instinct/mi200/mi250x.html) 按整块 OAM 记录 128 GB。 |
| `rx-5700-xt`、`rx-6900-xt`、`rx-7900-xtx`、`r9700` | [RX 5700 XT 标准版](https://www.amd.com/en/support/downloads/drivers.html/graphics/radeon-rx/radeon-rx-5000-series/amd-radeon-rx-5700-xt.html)、[RX 6900 XT](https://www.amd.com/en/products/graphics/desktops/radeon/6000-series/amd-radeon-rx-6900-xt.html)、[RX 7900 XTX](https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7900xtx.html) 和 [R9700](https://www.amd.com/en/products/graphics/workstations/radeon-ai-pro/ai-9000-series/amd-radeon-ai-pro-r9700.html) 采用独立桌面规格，不推及非公版。 |

## Intel、寒武纪、壁仞、燧原、摩尔线程

| 记录 | 核对结果与依据 |
| --- | --- |
| `gaudi2`、`gaudi3`、`gaudi3-pcie` | Intel [HL-225H](https://cdrdv2-public.intel.com/839363/Intel-Gaudi2-AI-Accelerators-whitepaper.pdf) 为 96 GB。Gaudi 3 的 [HL-325L OAM](https://cdrdv2-public.intel.com/817487/gaudi-3-ai-accelerator-hl-325l-oam-mezzanine-card-product-brief.pdf) 与 [HL-338 PCIe](https://cdrdv2-public.intel.com/817488/Gaudi%203%20PCIe%20Product%20Brief_RB_1_V6.pdf) 同为 128 GB，分别为 900 和 600 W。PCIe 未复制 OAM 峰值。 |
| `mlu370-x4`、`mlu370-x8` | 寒武纪 [X4](https://www.cambricon.com/index.php?a=lists&c=index&catid=371&m=content) 为 24 GB、150 W。[X8](https://cambricon.com/index.php?a=lists&c=index&catid=406&m=content) 为双芯 48 GB、250 W，不按双倍推算功耗或算力。 |
| `br100`、`br2xx` | 壁仞 [BR100 技术报告](https://www.hc34.hotchips.org/assets/program/conference/day1/GPU%20HPC/HC2022.BirenTech.MikeHong.LingjieXu.v01.pdf)可定位 64 GB OAM 模组。[BR2xx 披露](https://www.birentech.com/news/odug5ugc29npl8m6slum8d9k/)只到系列与超节点方案，列为系列概览，未从 FP8 或 FP4 大类推导具体编码。 |
| `yunsui-t20`、`yunsui-t21`、`yunsui-i20` | 燧原[招股书产品表](https://static.cninfo.com.cn/finalpage/2026-09-08/1225552227.PDF#page=139)与[注册稿](https://static.sse.com.cn/stock/disclosure/announcement/c/202606/002175_20260618_55YX.pdf#page=136#page=136)按 T2x 和 i2x 系列列 300 和 150 W。本次撤下三个型号的单卡功耗字段与对应字段证据，保留带来源的系列说明。[邃思 2.0](https://www.prnasia.com/story/324976-1.shtml)的 64 GB 上限未写入 T20、T21。[i20 发布稿](https://www.prnasia.com/story/344141-1.shtml)单列 819 GB/s，保留该值。 |
| `enflame-s60`、`enflame-l600` | 同一[招股书产品表](https://static.cninfo.com.cn/finalpage/2026-09-08/1225552227.PDF#page=139)直接点名 S60 与 L600，各自保留 300 与 700 W。P2010、P2000-L、P2110、P3110 的机柜容量均未按卡数平分。[上市公告书](https://static.cninfo.com.cn/finalpage/2026-09-10/1225556294.PDF)披露的回片情况不证明大规模交付。 |
| `mtt-s4000`、`mtt-s5000` | 摩尔线程 [S4000](https://docs.mthreads.com/s4000/s4000-doc-online/product_specifications/) 记录 48 GB。[申报稿](https://static.sse.com.cn/stock/disclosure/announcement/c/202506/002098_20250630_D74O.pdf#page=148)能证明 S5000 型号已公开。[2025 年年报](https://static.cninfo.com.cn/finalpage/2026-04-27/1225197717.PDF#page=20)披露 80 GB 及集群部署，未把报告期写为该配置的单卡首发或供货时间。 |

## 后续复核

新增记录时先核对原表中的型号、形态、容量、功耗口径，再决定是否可写入单卡字段。厂商方案页与安装手册有差异时保留两份来源并标明冲突。后续若有型号级参数，补上对应字段的独立证据和修订记录，再纳入筛选和数值比较。
