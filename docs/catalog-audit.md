# 硬件数据核对表

所有记录保留稳定 ID。预告、规划、系列及代际概览均单列，不参与产品精度覆盖统计。空栏以「—」表示，涵盖尚未核实、未披露和不适用的字段，不能按零值或不支持处理。点击型号查阅原始资料。维护方法见[数据指南](data.md)。

## 全部资料（含概览与规划）

各时间栏独立统计，同一变体可有多项时间。时间待核实表示连参考时间也没有。型号记录只能确认型号，公开记录说明在相应时间已有资料。规格栏统计已经填入数值或类型的变体数，未把整机总量或限定条件下的估计值补入单卡字段。

| 厂商 | 记录 | 公布 | 正式发布 | 公开记录 | 型号记录 | 上市 | 供货 | 时间待核实 | 容量 | 存储类型 | 带宽 | 功耗 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| NVIDIA | 56 | 43 | 23 | 16 | 5 | 8 | 0 | 0 | 54 | 51 | 50 | 49 |
| 华为 | 21 | 9 | 3 | 11 | 4 | 2 | 0 | 0 | 16 | 16 | 12 | 9 |
| 壁仞 | 2 | 1 | 1 | 2 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 1 |
| 海光 | 22 | 6 | 3 | 15 | 11 | 0 | 1 | 0 | 16 | 7 | 5 | 2 |
| 燧原 | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 2 |
| Intel | 3 | 3 | 3 | 1 | 0 | 0 | 0 | 0 | 3 | 3 | 3 | 3 |
| AMD | 18 | 18 | 12 | 0 | 4 | 13 | 0 | 0 | 15 | 15 | 15 | 13 |
| 寒武纪 | 2 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 2 | 2 |
| 摩尔线程 | 2 | 1 | 1 | 1 | 1 | 0 | 0 | 0 | 2 | 1 | 2 | 1 |
| 合计 | 131 | 88 | 53 | 46 | 25 | 23 | 1 | 0 | 109 | 97 | 90 | 82 |

## 产品与芯片

仅统计具体配置和芯片。具体配置包括板卡、模组和有独立资料的部署配置。可分别核对[代际与时间](time-evidence.csv)和[九项硬件规格](spec-evidence.csv)的原文。空白表示没有统一取值，分平台规格和冲突说明见详情页。

| 厂商 | 产品与芯片 | 其中芯片 | 已核正式发布 | 预告与规划 | 系列及代际概览 |
| --- | ---: | ---: | ---: | ---: | ---: |
| NVIDIA | 53 | 1 | 23 | 3 | 0 |
| 华为 | 17 | 4 | 3 | 4 | 0 |
| 壁仞 | 1 | 0 | 1 | 0 | 1 |
| 海光 | 18 | 0 | 0 | 0 | 4 |
| 燧原 | 5 | 0 | 5 | 0 | 0 |
| Intel | 3 | 0 | 3 | 0 | 0 |
| AMD | 15 | 0 | 12 | 3 | 0 |
| 寒武纪 | 2 | 0 | 2 | 0 | 0 |
| 摩尔线程 | 2 | 0 | 1 | 0 | 0 |
| 合计 | 116 | 5 | 50 | 10 | 5 |

## 优先复核

- 所有条目都有排序依据。查询厂商正式发布时，请单看「正式发布」列。
- 没有具体精度操作结论的条目有 12 个。[昇腾 960PR · 芯片规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-960pr)、[昇腾 970 · 芯片规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-970)、[昇腾 980 · 芯片规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-980)、[BR2xx · 系列披露](https://mikusilicon.mirena125194847.chatgpt.site/hardware/br2xx)、[DCU BW10 · 加速卡](https://mikusilicon.mirena125194847.chatgpt.site/hardware/bw10)、[深算四号 · DCU-4G · 工程样片](https://mikusilicon.mirena125194847.chatgpt.site/hardware/dcu-4)、[燧原 L600 · OAM · 700 W](https://mikusilicon.mirena125194847.chatgpt.site/hardware/enflame-l600)、[DCU S1000 · 1 个计算芯粒](https://mikusilicon.mirena125194847.chatgpt.site/hardware/hygon-s1000)、[DCU S2000 · 2 个计算芯粒](https://mikusilicon.mirena125194847.chatgpt.site/hardware/hygon-s2000)、[Instinct MI440X · 企业平台预告](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi440x)、[Instinct MI500 · 系列规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi500)、[Rubin Ultra · GTC 2025 规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rubin-ultra)

有独立正式发布依据的条目共 53 个。其他条目保留空值，未采用上市日期或软件文档日期填充。

## 逐项记录

每行可独立比对。型号记录、配置公开记录、公布、正式发布、上市和供货各自保留原始精度。资料编号对应 [sources.json](https://mikusilicon.mirena125194847.chatgpt.site/api/v1/sources.json)。精度列按「有可用路径 / 仅有明确排除 / 仅有线索 / 无记录」列出各格式数量，存储和模拟也属于可用路径，不代表原生矩阵运算。峰值和操作为记录条数。

### NVIDIA

| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| [A10 · PCIe · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a10) · 具体配置 | 已发布 | 公布 2021-04-12 | — | — | 2021-04-12 | — | — | — | 24 | GDDR6 | 600 | 150 | 11 | 27 | 8 / 17 / 0 / 0 | nv-a10-a30-gtc |
| [A100 · PCIe · 40 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a100-pcie-40) · 具体配置 | 已发布 | 公布 2020-06-22 | — | — | 2020-06-22 | — | — | — | 40 | HBM2 | 1555 | 250 | 11 | 28 | 8 / 17 / 0 / 0 | nv-aa1 |
| [A100 · PCIe · 80 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a100-pcie-80) · 具体配置 | 已发布 | 公布 2021-06-28 | — | — | 2021-06-28 | 2021-06-28 | — | — | 80 | HBM2e | 1935 | 300 | 11 | 28 | 8 / 17 / 0 / 0 | nv-a100-80pcie-isc |
| [A100 · SXM4 · 40 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a100-sxm-40) · 具体配置 | 已发布 | 公布 2020-05-14 | — | — | 2020-05-14 | 2020-05-14 | — | — | 40 | HBM2 | 1555 | 400 | 15 | 28 | 8 / 17 / 0 / 0 | nv-a100-gtc、nv-aa1、nv-amp |
| [A100 · SXM4 · 80 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a100-sxm-80) · 具体配置 | 已发布 | 公布 2020-11-16 | — | — | 2020-11-16 | 2020-11-16 | — | — | 80 | HBM2e | 2039 | 400 | 11 | 28 | 8 / 17 / 0 / 0 | nv-a100-sc20、nv-da80 |
| [A30 · PCIe · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a30) · 具体配置 | 已发布 | 公布 2021-04-12 | — | — | 2021-04-12 | — | — | — | 24 | HBM2 | 933 | 165 | 13 | 28 | 8 / 17 / 0 / 0 | nv-a10-a30-gtc |
| [A40 · PCIe · 48 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a40) · 具体配置 | 已发布 | 公布 2020-10-05 | — | — | 2020-10-05 | — | — | — | 48 | GDDR6 | 696 | 300 | 15 | 27 | 8 / 17 / 0 / 0 | nv-dtxl |
| [A800 · Active · 40 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a800-active) · 具体配置 | 已发布 | 公开记录 2023-08 | — | 2023-08 | — | — | — | — | 40 | HBM2 | 1500 | 240 | 2 | 28 | 8 / 17 / 0 / 0 | nv-archive-535-104-05、nv-chips-535-104-05 |
| [A800 · PCIe · 80 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a800-pcie-80) · 具体配置 | 已发布 | 公开记录 2022-11 | — | 2022-11 | — | — | — | — | 80 | — | 1935 | 300 | 13 | 28 | 8 / 17 / 0 / 0 | nv-archive-525-53、nv-chips-525-53 |
| [A800 · HGX SXM4 · 80 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/a800-sxm-80) · 具体配置 | 已发布 | 公开记录 2022-11 | — | 2022-11 | — | — | — | — | 80 | — | 2039 | 500 | 13 | 28 | 8 / 17 / 0 / 0 | nv-archive-525-53、nv-chips-525-53 |
| [B100 · 早期公告](https://mikusilicon.mirena125194847.chatgpt.site/hardware/b100) · 预告与规划 | 已公布 | 公布 2024-03-18 | — | — | 2024-03-18 | — | — | — | — | — | — | — | 0 | 6 | 不计入 | nv-b100-gtc |
| [B200 · SXM6 · 180 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/b200) · 具体配置 | 已部署 | 公布 2024-03-18 | — | — | 2024-03-18 | — | — | — | 180 | HBM3e | 8000 | 1000 | 16 | 33 | 19 / 6 / 0 / 0 | nv-dbb |
| [B300 · SXM · 288 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/b300) · 具体配置 | 已发布 | 公布 2025-03-18 | — | — | 2025-03-18 | — | — | — | 288 | HBM3e | 8000 | — | 15 | 32 | 19 / 6 / 0 / 0 | nv-dbu |
| [B300 · SXM6 · Dell 270 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/b300-dell) · 具体配置 | 有公开记录 | 公开记录 2026-03 | — | 2026-03 | — | — | — | — | 270 | — | — | 1100 | 0 | 32 | 19 / 6 / 0 / 0 | nv-xe9785-a04 |
| [H100 · NVL PCIe · 94 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h100-nvl) · 具体配置 | 已发布 | 公布 2023-03-21 | — | 2023-03-21 | 2023-03-21 | 2023-03-21 | — | — | 94 | HBM3 | 3900 | 400 | 13 | 30 | 10 / 15 / 0 / 0 | nv-dh1 |
| [H100 · PCIe · 80 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h100-pcie) · 具体配置 | 已发布 | 公布 2022-03-22 | — | 2022-03-22 | 2022-03-22 | 2022-03-22 | — | — | 80 | HBM2e | 2000 | 350 | 13 | 30 | 10 / 15 / 0 / 0 | nv-h100-gtc、nv-hop |
| [H100 · SXM5 · 80 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h100-sxm) · 具体配置 | 已发布 | 公布 2022-03-22 | — | 2022-03-22 | 2022-03-22 | 2022-03-22 | — | — | 80 | HBM3 | 3350 | 700 | 13 | 30 | 10 / 15 / 0 / 0 | nv-h100-gtc、nv-hop |
| [H100 · SXM5 · 94 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h100-sxm-94) · 具体配置 | 有公开记录 | 公开记录 2023-03 | — | 2023-03 | — | — | — | — | 94 | — | — | — | 0 | 30 | 10 / 15 / 0 / 0 | nv-h100-94-record |
| [H20 · SXM5 · 96 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h20) · 具体配置 | 已上市 | 公开记录 2024-08 | 2024-02 | 2024-08 | — | — | — | — | 96 | HBM3 | 4000 | 400 | 2 | 30 | 10 / 15 / 0 / 0 | nv-archive-550-54-14、nv-bjcloud-202408、nv-chips-550-54-14、nv-h20-xe、nv-mig |
| [H20 · SXM5 · 141 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h20-141) · 具体配置 | 已部署 | 公开记录 2025-05 | 2024-11 | 2025-05 | — | — | — | — | 141 | HBM3e | — | — | 0 | 31 | 10 / 15 / 0 / 0 | nv-archive-550-135、nv-chips-550-135、nv-h20-141-record、nv-h20-id、nv-h20-pliops |
| [H200 · NVL PCIe · 141 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h200-nvl) · 具体配置 | 已发布 | 公布 2024-11-18 | — | — | 2024-11-18 | — | — | — | 141 | HBM3e | 4800 | 600 | 13 | 30 | 10 / 15 / 0 / 0 | nv-h2n |
| [H200 · SXM5 · 141 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h200-sxm) · 具体配置 | 已发布 | 公布 2023-11-13 | — | 2023-11-13 | 2023-11-13 | 2023-11-13 | — | — | 141 | HBM3e | 4800 | 700 | 13 | 30 | 10 / 15 / 0 / 0 | nv-dh2、nv-h200、nv-h200-sc23 |
| [H800 · NVL PCIe · 94 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h800-nvl) · 具体配置 | 已发布 | 公开记录 2023-09-12 | 2023-08 | 2023-09-12 | — | — | — | — | 94 | HBM3 | 3900 | 400 | 0 | 30 | 10 / 15 / 0 / 0 | nv-archive-535-104-05、nv-chips-535-104-05、nv-h8s |
| [H800 · PCIe · 80 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h800-pcie) · 具体配置 | 已发布 | 公开记录 2023-04 | 2023-03 | 2023-04 | — | — | — | — | 80 | HBM2e | 2000 | 350 | 13 | 30 | 10 / 15 / 0 / 0 | nv-archive-525-105-17、nv-chips-525-105-17、nv-h800-pcie-record、nv-h8s |
| [H800 · SXM5 · 80 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/h800-sxm) · 具体配置 | 已部署 | 公开记录 2024-08 | 2023-03 | 2024-08 | — | — | — | — | 80 | HBM3 | 3350 | 700 | 0 | 30 | 10 / 15 / 0 / 0 | nv-archive-525-105-17、nv-bjcloud-202408、nv-chips-525-105-17、nv-h800-sxm-record、nv-ha、nv-pci-slot |
| [L4 · PCIe · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/l4) · 具体配置 | 已发布 | 公布 2023-03-21 | — | — | 2023-03-21 | 2023-03-21 | — | — | 24 | GDDR6 | 300 | 72 | 13 | 29 | 10 / 15 / 0 / 0 | nv-dh1 |
| [L40 · PCIe · 48 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/l40) · 具体配置 | 已发布 | 公布 2022-09-20 | — | — | 2022-09-20 | — | — | — | 48 | GDDR6 | 864 | 300 | 13 | 29 | 10 / 15 / 0 / 0 | nv-dl |
| [L40S · PCIe · 48 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/l40s) · 具体配置 | 已发布 | 公布 2023-08-08 | — | — | 2023-08-08 | — | — | — | 48 | GDDR6 | 864 | 350 | 13 | 29 | 10 / 15 / 0 / 0 | nv-dl4 |
| [P100 · PCIe · 12 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/p100-pcie-12) · 具体配置 | 已发布 | 公布 2016-06-19 | — | — | 2016-06-19 | — | — | — | 12 | HBM2 | 549 | 250 | 3 | 25 | 3 / 22 / 0 / 0 | nv-p100pci |
| [P100 · PCIe · 16 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/p100-pcie-16) · 具体配置 | 已发布 | 公布 2016-06-19 | — | — | 2016-06-19 | — | — | — | 16 | HBM2 | 732 | 250 | 3 | 25 | 3 / 22 / 0 / 0 | nv-p100pci |
| [P100 · SXM2 · 16 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/p100-sxm) · 具体配置 | 已发布 | 公布 2016-04-05 | — | — | 2016-04-05 | 2016-04-05 | — | — | 16 | HBM2 | 732 | 300 | 3 | 25 | 3 / 22 / 0 / 0 | nv-p100-gtc、nv-pas |
| [GeForce RTX 3070 · Founders Edition · 8 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-3070) · 具体配置 | 已上市 | 公布 2020-09-01 | — | — | 2020-09-01 | 2020-09-01 | 2020-10-29 | — | 8 | GDDR6 | 448 | 220 | 15 | 27 | 8 / 17 / 0 / 0 | nv-d30、nv-d3070 |
| [GeForce RTX 3080 · Founders Edition · 10 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-3080) · 具体配置 | 已上市 | 公布 2020-09-01 | — | — | 2020-09-01 | 2020-09-01 | 2020-09-17 | — | 10 | GDDR6X | 760 | 320 | 15 | 27 | 8 / 17 / 0 / 0 | nv-d30、nv-d3080 |
| [GeForce RTX 3090 · Founders Edition · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-3090) · 具体配置 | 已上市 | 公布 2020-09-01 | — | — | 2020-09-01 | 2020-09-01 | 2020-09-24 | — | 24 | GDDR6X | 936 | 350 | 15 | 27 | 8 / 17 / 0 / 0 | nv-d30、nv-d3090 |
| [GeForce RTX 4090 · 桌面 · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-4090) · 具体配置 | 已上市 | 公布 2022-09-20 | — | — | 2022-09-20 | 2022-09-20 | 2022-10-12 | — | 24 | GDDR6X | 1008 | 450 | 19 | 29 | 10 / 15 / 0 / 0 | nv-ada-gtc、nv-d40、nv-eb |
| [GeForce RTX 5090 · 桌面 · 32 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-5090) · 具体配置 | 已上市 | 公布 2025-01-06 | — | — | 2025-01-06 | 2025-01-06 | 2025-01-30 | — | 32 | GDDR7 | 1792 | 575 | 1 | 32 | 19 / 6 / 0 / 0 | nv-d50、nv-eb5、nv-rtx-ces |
| [RTX 6000 Ada · 工作站 · 48 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-6000-ada) · 具体配置 | 已发布 | 公布 2022-09-20 | — | — | 2022-09-20 | 2022-09-20 | — | — | 48 | GDDR6 | 960 | 300 | 17 | 29 | 10 / 15 / 0 / 0 | nv-ada-workstation、nv-d6a |
| [RTX A4000 · 工作站 · 16 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-a4000) · 具体配置 | 已发布 | 公布 2021-04-12 | — | — | 2021-04-12 | — | — | — | 16 | GDDR6 | 448 | 140 | 1 | 27 | 8 / 17 / 0 / 0 | nv-rtx-amp-ann |
| [RTX A5000 · 工作站 · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-a5000) · 具体配置 | 已发布 | 公布 2021-04-12 | — | — | 2021-04-12 | — | — | — | 24 | GDDR6 | 768 | 230 | 1 | 27 | 8 / 17 / 0 / 0 | nv-rtx-amp-ann |
| [RTX A6000 · 工作站 · 48 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-a6000) · 具体配置 | 已上市 | 公布 2020-10-05 | — | — | 2020-10-05 | — | 2020-12-15 | — | 48 | GDDR6 | 768 | 300 | 15 | 27 | 8 / 17 / 0 / 0 | nv-a40z、nv-dtxl |
| [RTX PRO 5000 Blackwell · 工作站 · 48 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-pro-5000) · 具体配置 | 已发布 | 公布 2025-03-18 | — | — | 2025-03-18 | 2025-03-18 | — | — | 48 | GDDR7 | 1344 | 300 | 2 | 32 | 19 / 6 / 0 / 0 | nv-d5、nv-pro-gtc |
| [RTX PRO 5000 Blackwell · 工作站 · 72 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-pro-5000-72) · 具体配置 | 已上市 | 上市 2025-12-18 | — | — | — | — | 2025-12-18 | — | 72 | GDDR7 | 1344 | 300 | 2 | 32 | 19 / 6 / 0 / 0 | nv-d5b |
| [RTX PRO 5000 Blackwell · Laptop · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-pro-5000-laptop) · 具体配置 | 已发布 | 公布 2025-03-18 | — | — | 2025-03-18 | 2025-03-18 | — | — | 24 | GDDR7 | 896 | 175 | 2 | 32 | 19 / 6 / 0 / 0 | nv-d5、nv-pro-gtc |
| [RTX PRO 6000 Blackwell · 工作站 · 96 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-pro-6000) · 具体配置 | 已发布 | 公布 2025-03-18 | — | — | 2025-03-18 | 2025-03-18 | — | — | 96 | GDDR7 | 1792 | 600 | 19 | 32 | 19 / 6 / 0 / 0 | nv-d5、nv-pro-gtc |
| [RTX PRO 6000 Blackwell · Max-Q 工作站 · 96 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-pro-6000-max-q) · 具体配置 | 已发布 | 公布 2025-03-18 | — | — | 2025-03-18 | 2025-03-18 | — | — | 96 | GDDR7 | 1792 | 300 | 19 | 32 | 19 / 6 / 0 / 0 | nv-d5、nv-pro-gtc |
| [RTX PRO 6000 Blackwell · 服务器 · 96 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rtx-pro-6000-server) · 具体配置 | 已上市 | 公布 2025-03-18 | — | — | 2025-03-18 | 2025-03-18 | — | — | 96 | GDDR7 | 1597 | 600 | 1 | 32 | 19 / 6 / 0 / 0 | nv-d5、nv-pro-gtc |
| [Rubin CPX · 128 GB GDDR7](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rubin-cpx) · 预告与规划 | 已公布 | 公布 2025-09-09 | — | — | 2025-09-09 | — | — | — | 128 | GDDR7 | — | — | 0 | 1 | 不计入 | nv-rb |
| [Rubin GPU · 单 GPU · 288 GB HBM4](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rubin-gpu) · 芯片 | 已发布 | 公布 2026-01-05 | — | — | 2026-01-05 | 2026-01-05 | — | — | 288 | HBM4 | 22000 | — | 9 | 34 | 19 / 6 / 0 / 0 | nv-drj、nv-rubin-ces |
| [Rubin Ultra · GTC 2025 规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rubin-ultra) · 预告与规划 | 路线图 | 公开记录 2025 | — | 2025 | — | — | — | — | — | HBM4e | — | — | 0 | 0 | 不计入 | nv-xr |
| [T4 · PCIe · 16 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/t4) · 具体配置 | 已发布 | 公布 2018-09-12 | — | — | 2018-09-12 | 2018-09-12 | — | — | 16 | GDDR6 | 320 | 70 | 4 | 26 | 6 / 19 / 0 / 0 | nv-t4-gtc、nv-t4d |
| [TITAN RTX · 桌面 · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/titan-rtx) · 具体配置 | 已发布 | 公布 2018-12-03 | — | — | 2018-12-03 | — | — | — | 24 | GDDR6 | 672 | 280 | 6 | 26 | 6 / 19 / 0 / 0 | nv-d-titan-rtx |
| [TITAN Xp · Pascal · 12 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/titan-xp) · 具体配置 | 已上市 | 公布 2017-04-06 | — | — | 2017-04-06 | — | 2017-04-06 | — | 12 | GDDR5X | 547.7 | 250 | 1 | 25 | 4 / 21 / 0 / 0 | nv-dp |
| [V100 · PCIe · 16 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/v100-pcie-16) · 具体配置 | 已发布 | 公开记录 2017-09 | — | 2017-09 | — | — | — | — | 16 | HBM2 | 900 | 250 | 3 | 26 | 6 / 19 / 0 / 0 | nv-vpc |
| [V100 · PCIe · 32 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/v100-pcie-32) · 具体配置 | 已发布 | 公布 2018-03-27 | — | — | 2018-03-27 | — | — | — | 32 | HBM2 | 900 | 250 | 3 | 26 | 6 / 19 / 0 / 0 | nv-v32a |
| [V100 · SXM2 · 16 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/v100-sxm-16) · 具体配置 | 已发布 | 公布 2017-05-10 | — | — | 2017-05-10 | 2017-05-10 | — | — | 16 | HBM2 | 900 | 300 | 3 | 26 | 6 / 19 / 0 / 0 | nv-dv、nv-v100-gtc |
| [V100 · SXM2 · 32 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/v100-sxm-32) · 具体配置 | 已发布 | 公布 2018-03-27 | — | — | 2018-03-27 | — | — | — | 32 | HBM2 | 900 | 300 | 3 | 26 | 6 / 19 / 0 / 0 | nv-v32a |

### 华为

| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| [昇腾 310 · 初代 · 推理 SoC](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-310) · 芯片 | 已发布 | 公布 2018-10-10 | — | — | 2018-10-10 | 2018 | — | — | — | — | — | 8 | 0 | 2 | 2 / 0 / 0 / 23 | v-asc-hc18、v-hc25 |
| [昇腾 310B · 200I A2 · 12 GB · 20 TOPS](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-310b-12g-20t) · 具体配置 | 有公开记录 | 公开记录 2024-11-29 | — | 2024-11-29 | — | — | — | — | 12 | LPDDR4X | — | 25 | 2 | 14 | 6 / 7 / 0 / 12 | v-asc-200-guide |
| [昇腾 310B · 200I A2 · 4 GB · 20 TOPS](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-310b-4g-20t) · 具体配置 | 有公开记录 | 公开记录 2024-11-29 | — | 2024-11-29 | — | — | — | — | 4 | LPDDR4X | — | 23.2 | 2 | 14 | 6 / 7 / 0 / 12 | v-asc-200-guide |
| [昇腾 310B · 200I A2 · 4 GB · 8 TOPS](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-310b-4g-8t) · 具体配置 | 有公开记录 | 公开记录 2024-11-29 | — | 2024-11-29 | — | — | — | — | 4 | LPDDR4X | — | 21 | 2 | 14 | 6 / 7 / 0 / 12 | v-asc-200-guide |
| [昇腾 310B · 200I A2 · 8 GB · 20 TOPS](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-310b-8g-20t) · 具体配置 | 有公开记录 | 公开记录 2024-11-29 | — | 2024-11-29 | — | — | — | — | 8 | LPDDR4X | — | 24.5 | 2 | 14 | 6 / 7 / 0 / 12 | v-asc-200-guide |
| [昇腾 310P · Atlas 300I Pro · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-310p) · 具体配置 | 有公开记录 | 公开记录 2022 | — | 2022 | — | — | — | — | 24 | LPDDR4X | 204.8 | 72 | 2 | 13 | 5 / 8 / 0 / 12 | v-a300、v-asc-300-catalog |
| [昇腾 910 · 初代 · SoC](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-910) · 芯片 | 已发布 | 公布 2018-10-10 | — | — | 2018-10-10 | 2019-08-23 | — | — | 32 | HBM2 | 1200 | 300 | 2 | 12 | 4 / 8 / 0 / 13 | v-asc-910-release、v-asc-hc18 |
| [昇腾 910B · 910B1 · 64 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-910b1) · 具体配置 | 已部署 | 公开记录 2025-09 | 2022-11-24 | 2025-09 | — | — | — | — | 64 | HBM | 1800 | — | 0 | 16 | 6 / 8 / 0 / 11 | v-asc-b-mindvl、v-asc-soc-2022 |
| [昇腾 910B · 910B2 · 64 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-910b2) · 具体配置 | 已部署 | 公开记录 2024-11 | 2022-11-24 | 2024-11 | — | — | — | — | 64 | HBM | 1800 | — | 0 | 16 | 6 / 8 / 0 / 11 | v-asc-b2-accellm、v-asc-soc-2022 |
| [昇腾 910B · 910B3 · 64 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-910b3) · 具体配置 | 已部署 | 公开记录 2026-02 | 2022-11-24 | 2026-02 | — | — | — | — | 64 | HBM | 1600 | — | 1 | 16 | 6 / 8 / 0 / 11 | v-asc-soc-2022、v-dual |
| [昇腾 910B · 910B4 · 32 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-910b4) · 具体配置 | 已部署 | 公开记录 2026-02 | 2022-11-24 | 2026-02 | — | — | — | — | 32 | HBM | 800 | — | 0 | 16 | 6 / 8 / 0 / 11 | v-asc-soc-2022、v-dual |
| [昇腾 910C · CloudMatrix384 · 128 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-910c) · 具体配置 | 已部署 | 公开记录 2025-06-15 | — | 2025-06-15 | — | — | — | — | 128 | 封装内堆叠内存 | 3200 | — | 2 | 16 | 6 / 8 / 0 / 11 | v-cm1 |
| [昇腾 950DT · 144 GB · 芯片上限](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-950dt) · 芯片 | 已发布 | 公布 2025-09-18 | — | — | 2025-09-18 | — | — | — | 144 | HBM · HiZQ 2.0 | 4000 | — | 12 | 36 | 15 / 1 / 0 / 9 | v-hc25 |
| [昇腾 950PR · 128 GB · 芯片上限](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-950pr) · 芯片 | 已发布 | 公布 2025-09-18 | — | — | 2025-09-18 | — | — | — | 128 | HBM · HiBL 1.0 | 1600 | — | 12 | 36 | 15 / 1 / 0 / 9 | v-hc25 |
| [昇腾 960DT · 芯片规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-960dt) · 预告与规划 | 路线图 | 公布 2026-09-17 | — | — | 2026-09-17 | — | — | — | — | — | — | — | 0 | 22 | 不计入 | v-hc26 |
| [昇腾 960PR · 芯片规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-960pr) · 预告与规划 | 路线图 | 公布 2026-09-17 | — | — | 2026-09-17 | — | — | — | — | — | — | — | 0 | 1 | 不计入 | v-hc26 |
| [昇腾 970 · 芯片规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-970) · 预告与规划 | 路线图 | 公布 2025-09-18 | — | — | 2025-09-18 | — | — | — | — | — | — | — | 0 | 0 | 不计入 | v-hc25 |
| [昇腾 980 · 芯片规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/ascend-980) · 预告与规划 | 路线图 | 公布 2026-09-17 | — | — | 2026-09-17 | — | — | — | — | — | — | — | 0 | 0 | 不计入 | v-hc26 |
| [昇腾 950PR · Atlas 150 · 84 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/atlas-150) · 具体配置 | 有公开记录 | 公开记录 2026-12-29 | — | 2026-12-29 | — | — | — | — | 84 | HBM | 1400 | 600 | 0 | 22 | 12 / 1 / 1 / 11 | v-a150 |
| [昇腾 950PR · Atlas 350 · 112 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/atlas-350) · 具体配置 | 已上市 | 公布 2026-03-20 | — | — | 2026-03-20 | 2026-03-20 | 2026-03-20 | — | 112 | HBM | 1400 | 600 | 0 | 37 | 16 / 1 / 0 / 8 | v-a350launch |
| [昇腾 950DT · Atlas 950 SuperPoD · 每颗 96 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/atlas-950-superpod-96) · 具体配置 | 已上市 | 上市 2026-09-17 | — | — | — | — | 2026-09-17 | — | 96 | 片上内存 | 4000 | — | 0 | 36 | 15 / 1 / 0 / 9 | v-pod |

### 壁仞

| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| [BR100 · OAM · 64 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/br100) · 具体配置 | 已发布 | 公布 2022-08-09 | — | 2022-08 | 2022-08-09 | 2022-08-09 | — | — | 64 | HBM2E | — | 550 | 0 | 7 | 5 / 0 / 1 / 19 | v-br100、v-br100-event、v-br100-launch |
| [BR2xx · 系列披露](https://mikusilicon.mirena125194847.chatgpt.site/hardware/br2xx) · 系列概览 | 已公布 | 公开记录 2026-07-18 | — | 2026-07-18 | — | — | — | — | — | — | — | — | 0 | 5 | 不计入 | v-br2 |

### 海光

| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| [DCU BW10 · 加速卡](https://mikusilicon.mirena125194847.chatgpt.site/hardware/bw10) · 具体配置 | 有公开记录 | 型号记录 2026-03-20 | 2026-03-20 | — | — | — | — | — | — | — | — | — | 0 | 0 | 0 / 0 / 0 / 25 | v-h-bw-servers |
| [DCU BW100 · 64 GB · 部署配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/bw100) · 具体配置 | 有公开记录 | 公开记录 2026-09-13 | 2025-06-30 | 2026-09-13 | — | — | — | — | 64 | HBM | — | — | 0 | 25 | 13 / 0 / 0 / 12 | v-h-bw-fly、v-h-peer |
| [DCU BW1000 · 64 GB · 部署配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/bw1000) · 具体配置 | 已部署 | 公开记录 2026-02-04 | 2025-12-09 | 2026-02-04 | — | — | — | — | 64 | HBM2e | — | — | 0 | 28 | 13 / 0 / 0 / 12 | v-h-bw-note、v-h-ihep-bw |
| [DCU BW1100 · 144 GB · 部署配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/bw1100) · 具体配置 | 已部署 | 公开记录 2026-05-09 | 2026-03-31 | 2026-05-09 | — | — | — | — | 144 | — | — | — | 0 | 28 | 13 / 0 / 0 / 12 | v-das、v-h-bw144-may |
| [DCU BW1100 · 96 GB · 部署配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/bw1100-96) · 具体配置 | 有公开记录 | 公开记录 2026-11-20 | 2026-03-31 | 2026-11-20 | — | — | — | — | 96 | — | — | — | 0 | 28 | 13 / 0 / 0 / 12 | v-das、v-h-bw96 |
| [DCU BW1102 · 144 GB · 测试配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/bw1102) · 具体配置 | 已部署 | 公开记录 2026-09-30 | — | 2026-09-30 | — | — | — | — | 144 | — | — | — | 0 | 21 | 13 / 0 / 0 / 12 | v-h-bw1102-bench |
| [DCU BW150 · 64 GB · 校园方案](https://mikusilicon.mirena125194847.chatgpt.site/hardware/bw150) · 具体配置 | 已部署 | 公开记录 2026-09-23 | 2025-12-12 | 2026-09-23 | — | — | — | — | 64 | HBM | — | — | 0 | 22 | 13 / 0 / 0 / 12 | v-h-bw150-campus、v-h-bw150-purchase |
| [深算一号 · 8100 · 系列上限](https://mikusilicon.mirena125194847.chatgpt.site/hardware/dcu-1) · 代际概览 | 已上市 | 公布 2021-03 | — | — | 2021-03 | 2021-03 | — | 2021 | 32 | HBM2 | 1000 | — | 0 | 5 | 不计入 | v-h-8100-launch、v-h-8100-sales、v-ipo |
| [深算二号 · 代际记录](https://mikusilicon.mirena125194847.chatgpt.site/hardware/dcu-2) · 代际概览 | 已上市 | 公布 2023 年第 3 季度 | — | — | 2023-Q3 | 2023-Q3 | — | — | — | — | — | — | 0 | 1 | 不计入 | v-dc2launch、v-h-dc2-interactive、v-h-dc2-sale |
| [深算三号 · 代际记录](https://mikusilicon.mirena125194847.chatgpt.site/hardware/dcu-3) · 代际概览 | 已上市 | 公开记录 2025-12-10 | — | 2025-12-10 | — | — | — | — | — | — | — | — | 0 | 7 | 不计入 | v-h-dc3-sale |
| [深算四号 · DCU-4G · 工程样片](https://mikusilicon.mirena125194847.chatgpt.site/hardware/dcu-4) · 代际概览 | 已发布 | 公布 2026-12-15 | — | — | 2026-12-15 | 2026-12-15 | — | — | — | — | — | — | 0 | 2 | 不计入 | v-dc4、v-h-dc4-format、v-h-dc4-sse |
| [DCU S1000 · 1 个计算芯粒](https://mikusilicon.mirena125194847.chatgpt.site/hardware/hygon-s1000) · 具体配置 | 已公布 | 公布 2026-12-15 | — | — | 2026-12-15 | — | — | — | — | — | — | — | 0 | 0 | 0 / 0 / 0 / 25 | v-h-dc4-event、v-h-dc4-models |
| [DCU S2000 · 2 个计算芯粒](https://mikusilicon.mirena125194847.chatgpt.site/hardware/hygon-s2000) · 具体配置 | 已公布 | 公布 2026-12-15 | — | — | 2026-12-15 | — | — | — | — | — | — | — | 0 | 0 | 0 / 0 / 0 / 25 | v-h-dc4-event、v-h-dc4-models |
| [DCU S4000 · 288 GB · 4 个计算芯粒](https://mikusilicon.mirena125194847.chatgpt.site/hardware/hygon-s4000) · 具体配置 | 已公布 | 公布 2026-12-15 | — | — | 2026-12-15 | — | — | — | 288 | — | 7200 | 3000 | 4 | 4 | 4 / 0 / 0 / 21 | v-h-dc4-event、v-h-dc4-models、v-h-s4000-event、v-h-s4000-spec |
| [DCU K100 · 32 GB · HOSFEM 配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/k100) · 具体配置 | 已部署 | 公开记录 2025-04-09 | 2024-06-06 | 2025-04-09 | — | — | — | — | 32 | GDDR6 | 768 | 300 | 0 | 7 | 4 / 0 / 0 / 21 | v-h-k100-buaa、v-h-k100-hosfem-v1 |
| [DCU K100 · 64 GB · 社区配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/k100-64) · 具体配置 | 已部署 | 公开记录 2025-02-03 | 2024-06-06 | 2025-02-03 | — | — | — | — | 64 | — | — | — | 0 | 4 | 3 / 0 / 0 / 22 | v-h-k100-buaa、v-h-k100-huaxi |
| [DCU K100-AI · 64 GB · JuZhou 配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/k100-ai) · 具体配置 | 已部署 | 公开记录 2024-11-17 | 2024-08-23 | 2024-11-17 | — | — | — | — | 64 | HBM3 | 896 | — | 0 | 23 | 10 / 1 / 0 / 14 | v-h-bupt、v-h-kai-paddle |
| [DCU K500SM_AI · 64 GB · 社区实例](https://mikusilicon.mirena125194847.chatgpt.site/hardware/k500sm-ai) · 具体配置 | 已部署 | 公开记录 2026-12-09 | — | 2026-12-09 | — | — | — | — | 64 | — | — | — | 0 | 16 | 9 / 1 / 0 / 15 | v-h-k500sm-run |
| [DCU Z100 · 32 GB · Opt-GPTQ 配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/z100) · 具体配置 | 已部署 | 公开记录 2023-09-01 | 2021-10-11 | 2023-09-01 | — | — | — | — | 32 | HBM2 | — | — | 0 | 3 | 2 / 0 / 0 / 23 | v-h-z100-cugb、v-h-z100-paddle |
| [DCU Z100L · 32 GB · 实验与平台配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/z100l) · 具体配置 | 已部署 | 公开记录 2023-06-07 | — | 2023-06-07 | — | — | — | — | 32 | — | 1024 | — | 0 | 10 | 6 / 0 / 0 / 19 | v-h-zl-glm |
| [DCU Z100L · 16 GB · 四卡部署配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/z100l-16) · 具体配置 | 已部署 | 公开记录 2025-10-14 | 2023-06-07 | 2025-10-14 | — | — | — | — | 16 | — | — | — | 0 | 2 | 2 / 0 / 0 / 23 | v-h-zl-atmos、v-h-zl-glm |
| [DCU Z100SM · 16 GB · 论文配置](https://mikusilicon.mirena125194847.chatgpt.site/hardware/z100sm) · 具体配置 | 已部署 | 公开记录 2024-12-13 | — | 2024-12-13 | — | — | — | — | 16 | — | — | — | 0 | 2 | 2 / 0 / 0 / 23 | v-h-z100sm-paper |

### 燧原

| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| [燧原 L600 · OAM · 700 W](https://mikusilicon.mirena125194847.chatgpt.site/hardware/enflame-l600) · 具体配置 | 已发布 | 公布 2025 | — | — | 2025 | 2025 | — | — | — | — | — | 700 | 0 | 3 | 0 / 0 / 3 / 22 | v-enflame、v-enflame-register |
| [燧原 S60 · PCIe · 风冷](https://mikusilicon.mirena125194847.chatgpt.site/hardware/enflame-s60) · 具体配置 | 已发布 | 公布 2024 | — | — | 2024 | 2024 | — | — | — | — | — | 300 | 0 | 8 | 3 / 2 / 0 / 20 | v-enflame、v-enflame-register |
| [云燧 i20 · 风冷 · P2110 部署](https://mikusilicon.mirena125194847.chatgpt.site/hardware/yunsui-i20) · 具体配置 | 已发布 | 公布 2021-12-07 | — | — | 2021-12-07 | 2021-12-07 | — | — | — | HBM2E | 819 | — | 0 | 5 | 5 / 0 / 0 / 20 | v-gcu-i20 |
| [云燧 T20 · 风冷 · P2010 部署](https://mikusilicon.mirena125194847.chatgpt.site/hardware/yunsui-t20) · 具体配置 | 已发布 | 公布 2021-07-07 | — | — | 2021-07-07 | 2021-07-07 | — | — | — | — | — | — | 0 | 5 | 5 / 0 / 0 / 20 | v-gcu-t2 |
| [云燧 T21 · 液冷 · P2000-L 部署](https://mikusilicon.mirena125194847.chatgpt.site/hardware/yunsui-t21) · 具体配置 | 已发布 | 公布 2021-07-07 | — | — | 2021-07-07 | 2021-07-07 | — | — | — | — | — | — | 0 | 5 | 5 / 0 / 0 / 20 | v-gcu-t2 |

### Intel

| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| [Gaudi 2 · HL-225H · OAM 1.1](https://mikusilicon.mirena125194847.chatgpt.site/hardware/gaudi2) · 具体配置 | 已发布 | 公布 2022-05-10 | — | — | 2022-05-10 | 2022-05-10 | — | — | 96 | HBM2E | 2460 | 600 | 3 | 13 | 7 / 1 / 1 / 16 | v-g2launch |
| [Gaudi 3 · HL-325L · OAM 2.0](https://mikusilicon.mirena125194847.chatgpt.site/hardware/gaudi3) · 具体配置 | 已发布 | 公布 2024-04-09 | — | — | 2024-04-09 | 2024-09-24 | — | — | 128 | HBM2E | 3700 | 900 | 9 | 16 | 9 / 0 / 0 / 16 | v-g3-release、v-g3-vision、v-g3launch |
| [Gaudi 3 · HL-338 · PCIe](https://mikusilicon.mirena125194847.chatgpt.site/hardware/gaudi3-pcie) · 具体配置 | 已发布 | 公布 2024-04-09 | — | 2024-09 | 2024-04-09 | 2024-09-24 | — | — | 128 | HBM2E | 3700 | 600 | 0 | 16 | 9 / 0 / 0 / 16 | v-g3-release、v-g3-vision、v-g3pcie-ett |

### AMD

| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| [Instinct MI100 · PCIe · 32 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi100) · 具体配置 | 已上市 | 公布 2020-11-16 | — | — | 2020-11-16 | 2020-11-16 | 2020-11-16 | — | 32 | HBM2 | 1200 | 300 | 7 | 17 | 6 / 8 / 0 / 11 | v-mi100、v-mi100-event、v-mi100-release |
| [Instinct MI250X · OAM · 128 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi250x) · 具体配置 | 已上市 | 公布 2021-11-08 | — | — | 2021-11-08 | 2021-11-08 | 2021-11-08 | — | 128 | HBM2E | 3200 | 500 | 8 | 18 | 6 / 8 / 0 / 11 | v-mi200-event、v-mi250x、v-mi250x-release |
| [Instinct MI300A · SH5 · APU · 128 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi300a) · 具体配置 | 已上市 | 公布 2023-12-06 | 2023-06-13 | — | 2023-12-06 | 2023-12-06 | 2023-12-06 | — | 128 | HBM3 | 5300 | 550 | 14 | 19 | 10 / 5 / 0 / 10 | v-mi300-announce、v-mi300-event、v-mi300a、v-mi300a-release |
| [Instinct MI300X · OAM · 192 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi300x) · 具体配置 | 已上市 | 公布 2023-06-13 | — | — | 2023-06-13 | 2023-12-06 | 2023-12-06 | — | 192 | HBM3 | 5300 | 750 | 14 | 25 | 11 / 6 / 0 / 8 | v-mi300-announce、v-mi300-event、v-mi300a-release、v-mi300x |
| [Instinct MI325X · OAM · 256 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi325x) · 具体配置 | 已上市 | 公布 2024-10-10 | 2024-06-02 | — | 2024-10-10 | 2024-10-10 | 2024-10-10 | — | 256 | HBM3E | 6000 | 1000 | 14 | 23 | 10 / 7 / 0 / 8 | v-mi325-event、v-mi325-preview、v-mi325x、v-mi325x-release |
| [Instinct MI350P · PCIe · 144 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi350p) · 具体配置 | 已发布 | 公布 2026-05-07 | — | — | 2026-05-07 | — | — | — | 144 | HBM3E | 4000 | 600 | 16 | 27 | 17 / 2 / 0 / 6 | v-mi350p-date |
| [Instinct MI350X · OAM · 288 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi350x) · 具体配置 | 已上市 | 公布 2025-06-12 | 2024-06-02 | — | 2025-06-12 | 2025-06-12 | 2025-06-12 | — | 288 | HBM3E | 8000 | 1000 | 16 | 27 | 17 / 2 / 0 / 6 | v-mi325-preview、v-mi350-release、v-mi350x |
| [Instinct MI355X · OAM · 288 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi355x) · 具体配置 | 已上市 | 公布 2025-06-12 | — | — | 2025-06-12 | 2025-06-12 | 2025-06-12 | — | 288 | HBM3E | 8000 | 1400 | 16 | 27 | 17 / 2 / 0 / 6 | v-mi350-release、v-mi355x |
| [Instinct MI430X · HPC · 预告](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi430x) · 预告与规划 | 已公布 | 公布 2025-10-27 | — | — | 2025-10-27 | — | — | — | — | — | — | — | 0 | 2 | 不计入 | v-mi430-ann |
| [Instinct MI440X · 企业平台预告](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi440x) · 预告与规划 | 已公布 | 公布 2026-01-05 | — | — | 2026-01-05 | — | — | — | — | — | — | — | 0 | 0 | 不计入 | v-ces26 |
| [Instinct MI450X · EAM · 288 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi450x) · 具体配置 | 已上市 | 公布 2026-11-12 | — | — | 2026-11-12 | — | 2026-11-12 | — | 288 | HBM4 | 23300 | — | 15 | 13 | 10 / 0 / 0 / 15 | v-mi400-update、v-mi450x |
| [Instinct MI455X · EAM · 432 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi455x) · 具体配置 | 已上市 | 公布 2026-07-23 | 2026-01-05 | — | 2026-07-23 | — | 2026-07-23 | — | 432 | HBM4 | 23300 | — | 15 | 13 | 10 / 0 / 0 / 15 | v-ces26、v-mi455x、v-mi455x-release |
| [Instinct MI500 · 系列规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi500) · 预告与规划 | 路线图 | 公布 2026-01-05 | — | — | 2026-01-05 | — | — | — | — | — | — | — | 0 | 0 | 不计入 | v-ces26 |
| [Radeon Instinct MI60 · PCIe · 32 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mi60) · 具体配置 | 已上市 | 公布 2018-11-06 | — | — | 2018-11-06 | 2018 | 2018-11-18 | — | 32 | HBM2 | 1000 | 300 | 4 | 5 | 5 / 0 / 0 / 20 | v-mi60-report、v-mi60-spec、v-vega |
| [Radeon AI PRO R9700 · 桌面版 · 32 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/r9700) · 具体配置 | 已发布 | 公布 2025-05-20 | — | — | 2025-05-20 | 2025-05-21 | — | — | 32 | GDDR6 | 640 | 300 | 10 | 19 | 8 / 6 / 0 / 11 | v-computex、v-r9700-event |
| [Radeon RX 5700 XT · 标准版 · 8 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rx-5700-xt) · 具体配置 | 已上市 | 公布 2019-06-10 | — | — | 2019-06-10 | 2019-Q2 | 2019-07-07 | — | 8 | GDDR6 | 448 | 225 | 2 | 3 | 3 / 0 / 0 / 22 | v-rx57、v-rx57-announce、v-rx57-quarter |
| [Radeon RX 6900 XT · 桌面版 · 16 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rx-6900-xt) · 具体配置 | 已上市 | 公布 2020-10-28 | — | — | 2020-10-28 | 2020-10-28 | 2020-12-08 | — | 16 | GDDR6 | 512 | 300 | 2 | 14 | 6 / 8 / 0 / 11 | v-rx6、v-rx69、v-rx69-event |
| [Radeon RX 7900 XTX · 桌面版 · 24 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/rx-7900-xtx) · 具体配置 | 已上市 | 公布 2022-11-03 | — | — | 2022-11-03 | 2022-11-03 | 2022-12-13 | — | 24 | GDDR6 | 960 | 355 | 5 | 19 | 6 / 8 / 0 / 11 | v-rx79、v-rx79-announce、v-rx79-event |

### 寒武纪

| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| [MLU370-X4 · 单槽](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mlu370-x4) · 具体配置 | 已发布 | 公布 2021 | — | — | 2021 | 2021 | — | — | 24 | LPDDR5 | 307.2 | 150 | 0 | 5 | 5 / 0 / 0 / 20 | v-mlu370-year |
| [MLU370-X8 · 双芯 · 双槽](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mlu370-x8) · 具体配置 | 已发布 | 公布 2022-03-21 | — | — | 2022-03-21 | 2022-03-21 | — | — | 48 | LPDDR5 | 614.4 | 250 | 0 | 5 | 5 / 0 / 0 / 20 | v-mlu370-launch |

### 摩尔线程

| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |
| [MTT S4000 · 双槽 · 48 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mtt-s4000) · 具体配置 | 已发布 | 公布 2023-09 | — | — | 2023-09 | 2023-09 | — | — | 48 | GDDR6 | 768 | 450 | 6 | 7 | 6 / 0 / 0 / 19 | v-mt-date |
| [MTT S5000 · 80 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/mtt-s5000) · 具体配置 | 已部署 | 公开记录 2026-04-27 | 2025-06-30 | 2026-04-27 | — | — | — | — | 80 | — | 1600 | — | 0 | 10 | 9 / 0 / 0 / 16 | v-mt-delivery、v-mt-ipo-2025 |
