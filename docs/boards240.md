# 海光设备与整机证据核对

核对日为 2026 年 12 月 30 日。下表的日期取论文发表日或固定版本的提交日，只说明该配置当时已有记录。三款设备的代际根据已知同目标型号推定。厂商尚未逐款给出直接对应，数据库均标为「推定」。

| 设备配置  | 已有记录   | 容量与使用条件                                                                                                                                                                                                                                                                                                                                                                              | 编译目标依据                                                                                                                                                                                                                                                                                           |
| --------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Z100SM    | 2024-12-13 | [论文第 6.1 节](https://link.springer.com/article/10.1007/s42514-024-00200-3)记录曙光云节点的 16 GB 和 64 个计算单元                                                                                                                                                                                                                                                                        | [PyQCU 的另一组节点](https://github.com/ZhangXin8069/PyQCU/blob/727740593fb8c3ff1229d2d1d9ca0a9e093e4711/skills/pyqcu-env-ac9r/references/environment-facts.md#L14)报告 gfx906，未单列容量                                                                                                             |
| K500SM_AI | 2026-12-09 | [租用实例](https://github.com/SonoL7/strata-qwen4-dcu/blob/12b311e51dc332878f9f8cc0bc3a26837e087fba/README.md#L132-L138)标为 64 GB，120 CU。另测的 K100-AI 为 128 CU                                                                                                                                                                                                                        | [同项目环境记录](https://github.com/SonoL7/strata-qwen4-dcu/blob/12b311e51dc332878f9f8cc0bc3a26837e087fba/data/hardware.zh-CN.md#L31-L45)列出 gfx928 和约 600 MHz 限频。跑分不计作峰值                                                                                                                 |
| BW1102    | 2026-09-30 | [9 月 29 日测试、次日提交](https://github.com/HYGON-AI/flash-train/blob/7f3f4425ee43b5b8a625ca75875783ebc11be8bc/benchmarks/results/gemm-fp32-20260929T143444.json#L3-L16)，可见 8 卡。[采集代码](https://github.com/HYGON-AI/flash-train/blob/7f3f4425ee43b5b8a625ca75875783ebc11be8bc/benchmarks/ftrain_bench/env.py#L35-L42)读取当前一张卡的字节数并除以 2³⁰，144.0 GiB 按 144 GB 档收录 | 测试快照的架构为 unknown。另据海光的[运行指南](https://github.com/HYGON-AI/flash-train/blob/b9bf519f42b5cb048a79f678e3104038f14cf0a9/docs/usage.md#L105)和[算子测试](https://github.com/HYGON-AI/adapter-das/blob/3b13524b7f793ce935512d6a29a6cedad8336ce0/docs/mamba-state-scatter.md#L29)确认 gfx938 |

## BW10 的两份社区记录有冲突

[海光管理工具](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/structs.go#L788-L857)把 0x6360、0x6370 分别映射为 BW10、BW100。[采购清单转载](https://www.qianlima.com/bid-614196607.html)也将两者分列为 DCU-3G，代际仍标推定。

[设备对照表](https://github.com/Sherlolo/hcu-infer-pilot/blob/eb005842a679aaee19ea69638ab62abd882e6c1f/skills/kernel-hip-handbook/references/BW150硬件介绍.md#L39-L49)与[节点说明](https://github.com/Sherlolo/hcu-infer-pilot/blob/eb005842a679aaee19ea69638ab62abd882e6c1f/skills/kernel-triton-optimize/references/long_form_intro_zh.md#L789-L830)同属一个项目，记录 48 CU。[另一项目](https://github.com/benyuereal/llm-optimize/blob/58944bc581319f79a2f61328d40905192ead8c03/vllm/gemm-optimize/gemma4/README.md#L137)使用 80 CU。两处均提到 gfx936，尚缺一份将设备 ID、型号、编译目标、CU 数和显存同时列出的原始输出。暂不据此赋予 BW10 任何矩阵指令，31 GB 的社区读数也不作为产品标称规格。

## 深算四号的两种 96 卡配置

[曙光发布稿](https://www.sugon.com/product/storage/news_detail/3091?cate_p_id=)区分了 12 台 scaleX8 互联的风冷系统与单柜 scaleX96。下表取自[同一场发布会](https://m.sohu.com/a/1115217521_128469)的不同演示页，均为系统标称值。

| S2000 系统                                                                                 |    显存 | 聚合显存带宽 |        FP8 |        FP4 |
| ------------------------------------------------------------------------------------------ | ------: | -----------: | ---------: | ---------: |
| [64 卡 scaleX64](https://q4.itc.cn/images01/20261215/3e6e4ecaa8e64bac9e13c607e691ff9a.png) |  9.2 TB |   217.6 TB/s |  83 PFLOPS | 166 PFLOPS |
| [96 卡风冷系统](https://q2.itc.cn/images01/20261215/d9f7d17c438541a38f2b20492ca605ff.png)  | 13.8 TB |   326.4 TB/s | 125 PFLOPS | 250 PFLOPS |

按十进制单位均摊，9,200 ÷ 64 与 13,800 ÷ 96 都是 143.75 GB，聚合显存带宽除以相应卡数均为 3.4 TB/s。原始容量有舍入，页面只以约 144 GB 表示。单卡显存、带宽、峰值和精度支持字段保留空值，避免估算参与规格筛选或排名。

另两种[单柜系统采用 S4000](https://q5.itc.cn/images01/20261215/81b64a9b67c547449f8485ac395894b0.png)。[scaleX96](https://q8.itc.cn/images01/20261215/3028d7778acf4896987a6dc6110117d6.png) 与 [scaleX192](https://q0.itc.cn/images01/20261215/e34ac3c613c449da8d97c849891df1e5.png) 将 FP16/BF16 合列为整机 151 和 302 PFLOPS。单芯片设计表没有独立的 BF16 数据，不能据此认定 BF16 矩阵指令。

[海光在上证 e 互动的回复](https://sns.sseinfo.com/qadetail.do?weiboId=1799342)与 [S4000 设计表](https://doc-fd.zol-img.com.cn/t_s2000x2000/g8/M00/0A/07/ChMkLWsgzryIYC8aAB6RDjmOjdoAAKozgHqGmYAHpEm090.jpg)的 288 GB、7.2 TB/s 及两种分块 FP4 格式相符。公司在 12 月 24 日披露客户验证和量产准备进展，尚未确认批量供货日。该回复未逐款点名，因此没有将这些参数推广到全系列。
