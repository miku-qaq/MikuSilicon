# AMD 与 Intel 规格复核 · v2.3.2

本轮覆盖库内 18 个 AMD 条目与 3 个 Intel 条目。复核依据为厂商产品页、白皮书和指令手册，未在实卡上运行算子。容量为 GB、显存带宽为十进制 GB/s、功耗为 W。功耗栏区分 TDP、TBP 和峰值，不用于估算实际训练耗电。未给出明确量产规格的字段仍留空。

| 产品                                                                                                                                    | 容量 / 带宽 | 功耗口径               | 日期与配置边界                                               |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ---------------------- | ------------------------------------------------------------ |
| [MI60](https://www.amd.com/en/support/downloads/drivers.html/accelerators/instinct/instinct-mi-series/instinct-mi60.html)               | 32 / 1000   | 峰值 300               | 2018-11-06 公布，11-18 上市                                  |
| [MI100](https://www.amd.com/en/products/accelerators/instinct/mi100.html)                                                               | 32 / 1200   | 峰值 300               | 2020-11-16 上市                                              |
| [MI250X](https://www.amd.com/en/products/accelerators/instinct/mi200/mi250x.html)                                                       | 128 / 3200  | TDP 500，峰值 560      | 2021-11-08 上市                                              |
| [MI300A](https://www.amd.com/en/products/accelerators/instinct/mi300/mi300a.html)                                                       | 128 / 5300  | APU 550，峰值 760      | 2023-12-06 上市，CPU 和 GPU 共享显存                         |
| [MI300X](https://www.amd.com/en/products/accelerators/instinct/mi300/mi300x.html)                                                       | 192 / 5300  | 峰值 750               | 2023-06-13 公布，12-06 上市                                  |
| [MI325X](https://www.amd.com/en/products/accelerators/instinct/mi300/mi325x.html)                                                       | 256 / 6000  | 峰值 1000              | 2024-10-10 的量产配置与 6 月预告的 288 GB 不同               |
| [MI350X](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350x.html)                                                       | 288 / 8000  | TBP 1000               | 2025-06-12，OAM                                              |
| [MI355X](https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html)                                                       | 288 / 8000  | TBP 1400               | 2025-06-12，OAM                                              |
| [MI350P](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350p.html)                                                       | 144 / 4000  | 最大 TBP 600，可设 450 | 2026-05-07 为公开介绍日期，产品页未给上市日                  |
| [MI455X](https://www.amd.com/en/products/accelerators/instinct/mi400/mi455x.html)                                                       | 432 / 23300 | 未列                   | 2026-07-23 上市，12 组 HBM4                                  |
| [MI450X](https://www.amd.com/en/products/accelerators/instinct/mi400/mi450x.html)                                                       | 288 / 23300 | 未列                   | 2026-11-12 上市，8 组 HBM4                                   |
| [RX 5700 XT](https://www.amd.com/en/support/downloads/drivers.html/graphics/radeon-rx/radeon-rx-5000-series/amd-radeon-rx-5700-xt.html) | 8 / 448     | 典型板卡 225           | 标准版，2019-07-07 上市                                      |
| [RX 6900 XT](https://www.amd.com/en/products/graphics/desktops/radeon/6000-series/amd-radeon-rx-6900-xt.html)                           | 16 / 512    | 典型板卡 300           | 2020-12-08 上市                                              |
| [RX 7900 XTX](https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7900xtx.html)                          | 24 / 960    | 典型板卡 355           | 2022-12-13 上市，带宽取外部 GDDR6                            |
| [R9700](https://www.amd.com/en/products/graphics/workstations/radeon-ai-pro/ai-9000-series/amd-radeon-ai-pro-r9700.html)                | 32 / 640    | 板卡 300               | 2025 年 5 月 20 日美国东部时间与台北 21 日是同一场活动       |
| MI430X、MI440X、MI500                                                                                                                   | 未填        | 未填                   | 预告或工程估计与量产规格分开                                 |
| [Gaudi 2 HL-225H](https://cdrdv2-public.intel.com/839363/Intel-Gaudi2-AI-Accelerators-whitepaper.pdf)                                   | 96 / 2460   | 最高 600               | 2022-05-10 发布，带宽采用后续跨代白皮书表 1，原白皮书写 2450 |
| [Gaudi 3 HL-325L](https://cdrdv2-public.intel.com/817487/gaudi-3-ai-accelerator-hl-325l-oam-mezzanine-card-product-brief.pdf)           | 128 / 3700  | 最高 900               | 2024-04-09 公布、09-24 发布，OAM                             |
| [Gaudi 3 HL-338](https://cdrdv2-public.intel.com/817488/Gaudi%203%20PCIe%20Product%20Brief_RB_1_V6.pdf)                                 | 128 / 3700  | TDP 600                | 同一代的 PCIe 板卡，顶板 900 GB/s 未标方向，不填双向数值     |

## 需保留的差异

- [MI60 公布稿](https://ir.amd.com/news-events/press-releases/detail/859/amd-unveils-worlds-first-7nm-datacenter-gpus----powering-the-next-era-of-artificial-intelligence-cloud-computing-and-high-performance-computing-hpc)脚注给出 14.8 TFLOPS 和每链路双向 100 GB/s，产品规格写 14.7 TFLOPS 和 92 GB/s。FP32 取规格页，双向合计沿用有公式的首发值 200 GB/s。两处差异均在卡片中保留。
- [ROCm 精度表](https://rocm.docs.amd.com/en/latest/reference/precision-support.html)分开列出计算单元和矩阵单元。CDNA 1–4 的 V_PK_FMA_F16 使用 FP16 累加，库内的 FP16 MFMA 示例使用 FP32 累加。
- [RDNA 3](https://gpuopen.com/download/rdna3-shader-instruction-set-architecture-feb-2023.pdf#page=363) 和 [RDNA 4](https://gpuopen.com/download/rdna4-instruction-set-architecture.pdf#page=403) 的 INT4、INT8、FP16、BF16 可分别查向量点积和 WMMA。RDNA 4 手册第 409 页还列出 FP8 向量点积，但 ROCm 表对通用计算单元给出否定标记。R9700 当前只将两种 FP8 的矩阵路径计入支持结果，另列出该冲突。
- [Intel 跨代白皮书](https://cdrdv2-public.intel.com/817486/gaudi-3-ai-accelerator-white-paper.pdf)表 1 的 600 / 1200 GB/s 为网络接口双向总和。HL-325L 在八卡底板上有 21 个接口连接节点内其他卡，另 3 个用于对外通信。
