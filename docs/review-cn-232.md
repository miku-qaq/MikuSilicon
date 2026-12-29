# 五家厂商的规格复核 · v2.3.2

本次对华为 20 条、寒武纪 2 条、壁仞 2 条、燧原 5 条和摩尔线程 2 条记录检查了字段来源。逐项检查覆盖现有的日期、状态、芯片、存储、功耗及互联字段。以下列出对照原文的重点。未做真机测试。

## 华为

- [Atlas 950 液冷超节点技术规格](https://www.hiascend.com/hardware/cluster)列出最多 1024 颗 950DT，每颗 96 GB，片上内存带宽最高 4.0 TB/s。单柜互联和整机算力仅列在说明中。另保留 144 GB 的芯片上限。2026-09-17 是[液冷超节点上市活动](https://www.hiascend.com/activities/dynamic-news/20260918-2)的日期，报道发表于次日。
- [处理器与产品对照表](https://www.hiascend.com/en-sg/document/detail/en/Glossary/productform/hardwaredesc_0001.html)区分 Atlas 350 所用 950PR 和 Atlas 950 液冷版所用 950DT。[Atlas 350 规格](https://www.hiascend.com/zh/hardware/accelerator-card)把 MXFP6 列在 804 档，保留该卡的有条件支持，不转移到其他产品。
- [Atlas 200I A2 用户指南表 3-1](https://www.hiascend.com/doc_center/source/zh/Atlas%20200I%20A2/24.1.RC3/intro/userguide/Atlas%20200I%20A2%20%E5%8A%A0%E9%80%9F%E6%A8%A1%E5%9D%97%20%E7%94%A8%E6%88%B7%E6%8C%87%E5%8D%97.pdf#page=12)中，12 GB 和 8 GB 对应 Board ID 0x42 和 0x43。两款 4 GB 则分别是 20 TOPS 的 0x48 和 8 TOPS 的 0x44。按位宽和速率推算的带宽单独展示，未写入直接标称值。
- [初代昇腾 310](https://www-file.huawei.com/admin/asset/v1/pro/view/16e454a6db99405383c30ddabe33e534.pdf#page=10)为单芯片 8 W。每核 96 GB/s 对应[架构论文表 5](https://www-file.huawei.com/admin/asset/v1/pro/view/6ca306adab0a4852bacffce25f5573ec.pdf#page=113)的末级缓存带宽。[CloudMatrix384 论文第一版](https://arxiv.org/pdf/2506.12708v1#page=11)中 910C 的 128 GB 是单封装两颗裸片合计。

## 其他厂商

- 寒武纪 [X4](https://www.cambricon.com/index.php?a=lists&c=index&catid=371&m=content) 与 [X8](https://www.cambricon.com/index.php?a=lists&c=index&catid=406&m=content) 各引自己的产品页，200 GB/s 的双向卡间互联只用于 X8。[S4/S8](https://www.cambricon.com/index.php?a=lists&c=index&catid=365&m=content) 合列两档容量，暂不逐型号分配。
- [BR100 会议报告第 3 页](https://www.hc34.hotchips.org/assets/program/conference/day1/GPU%20HPC/HC2022.BirenTech.MikeHong.LingjieXu.v01.pdf#page=3)给出 64 GB HBM2E 和 550 W 最大 TDP。外部总 I/O 带宽未计入显存带宽。[BR2xx](https://www.birentech.com/news/odug5ugc29npl8m6slum8d9k/) 区分电互联和光互联方案，FP8、FP4 暂停留在大类。
- [燧原注册稿第 136、137、143 页](https://static.sse.com.cn/stock/disclosure/announcement/c/202606/002175_20260618_55YX.pdf#page=136)分别核对板卡规格、机柜配置和产品演进图。S60 与 L600 的 300 W 和 700 W 按板卡及模组列出。T2x、i2x 的系列功耗及机柜总存储不填给单卡。
- [MTT S4000](https://docs.mthreads.com/s4000/s4000-doc-online/product_specifications/) 为 48 GB、768 GB/s、450 W，逐字段引用规格书。[MTT S5000](https://www.mthreads.com/product/S5000) 有风冷及液冷 OAM 形态。未从 MGX 八卡配置推算单卡额定功耗。
