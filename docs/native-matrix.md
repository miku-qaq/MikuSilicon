# 原生矩阵乘与左右输入

MikuSilicon v2.4.0 · 2026-12-30

要判断一张卡能否直接做某个乘法，先选定硬件，再确认矩阵单元接收的两个乘数。允许更高精度累加。仅有权重文件、量化软件、向量点积或整机汇总时，分别记录这些证据能说明的内容。本站未在每张卡上运行内核。

[打开原生矩阵乘](https://mikusilicon.mirena125194847.chatgpt.site/matrix?mode=native) · [海光编译目标](https://mikusilicon.mirena125194847.chatgpt.site/targets) · [三种范围的统计](precision.md#核实情况与支持范围)

## 选择合适的范围

| 想确认的问题 | 在矩阵中选择 | 如何阅读 |
| --- | --- | --- |
| 矩阵单元能否直接接收这个精度的乘数 | 原生矩阵乘 | 普通格式按无块级缩放查询，MXFP4 等完整方案另列。FP4 格式列要求两侧均为 FP4。 |
| 向量单元能否做点积，有没有硬件转换指令 | 全部硬件 | 增加非矩阵运算、明确列出的硬件转换、条件输入和硬件规格。 |
| 存储、转换、软件模拟、框架或特定算子是否另有路径 | 全部路径 | 保留历次版本的原始操作记录和部署条件。省略 `mode` 时采用此范围。 |

「按精度筛选」选择硬件行，「显示列」独立决定展示与导出的列。两种精度在同一设备上都有路径，不足以说明可以相乘。查询特定乘法时，点「查左右输入」，分别设置 A、B。交换方向后应重新看结果。选择一种块级缩放方案时，任一侧匹配即可。仅需要两侧均不带块级缩放的组合时选「无块缩放」。

![海光原生矩阵乘筛选、判定范围与证据图例](native-matrix.png)

## 从一个具体问题查到原文

1. [查海光的 E4M3FN × E5M2](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89&mode=native&lhs=e4m3fn&rhs=e5m2&scaling=none)。BW1100 两种容量与 BW1102 可追到 gfx938 的 [LIT MMAC 输入定义](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx938.hpp#L191-L293)。96 GB 版按型号匹配，部署表没有单列编译目标。分组缩放在指令外执行，不能据此认定原生 MXFP8。详见[海光指令核对](hygon-isa240.md)。
2. [查昇腾的 E1M2 × E2M1](https://mikusilicon.mirena125194847.chatgpt.site/matrix?mode=native&vendor=%E5%8D%8E%E4%B8%BA&lhs=e1m2&rhs=e2m1&scaling=block)。[Ascend C 左右输入表](https://asc.gitcode.com/api/SIMD-API/tensor_api/matrix_compute/mmad_compute/mmad.html)列出每侧沿 K 每 32 个元素共享一个 E8M0。右侧的 E2M1 对应标准 MXFP4。左侧显示 E1M2 和 E8M0 / 32。MXHiF4 使用另一种 64 元素分组，详见[接口与布局](vendor240.md)。
3. [查无块缩放的 E2M1 × E2M1](https://mikusilicon.mirena125194847.chatgpt.site/matrix?mode=native&lhs=e2m1&rhs=e2m1&scaling=none)。切换到「带块缩放」可核对两类输入的差别。部分指令允许 A 和 B 分别选择精度，具体以 [PTX 矩阵指令](https://docs.nvidia.com/cuda/parallel-thread-execution/#warp-level-matrix-instructions-mma)和 [CDNA 4 ISA §7.1.5](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/amd-instinct-cdna4-instruction-set-architecture.pdf#page=58)为准。仅在有独立类型字段或明确列出组合时展开有序对。旧架构不继承这些组合。

![海光交叉 FP8 结果，两侧输入、累加和依据分列](operand-pairs.png)

## 证据如何影响结果

- **原生矩阵**表示已有对应矩阵运算依据。指令文档、厂商硬件接口、编译实现和硬件规格分开标注。编译器后端的限制只适用于列出的目标及版本。
- **仅缩放**表示查到带缩放因子的元素输入，普通路径在列明的接口范围内被排除。点开可查具体的块长、输入类型和组合。
- **点积、整机合列**在原生矩阵乘中只作线索。S2000 的整机均分值不会进入单卡排序，S4000 的整机 BF16 也不计入原生支持。详见[配置与整机证据](boards240.md)。
- **设计指标**表示厂商单芯片资料明确给出张量计算格式。S4000 的 FP16、MXFP4、NVFP4 计入格式列，未据此生成任何指令组合。FP8 和 FP6 的合列峰值不能确定具体元素编码。
- **证据冲突**在同一操作、指令、输入、布局、缩放与版本下保留两方的来源，暂停该路径的肯定结论。无关指令单独判断。无结果或资料缺失仍需核对，不能按不支持统计。

## 复现查询

[API v1](api.md) 的 `matrix.json` 返回两种硬件范围的记录。`pairs.json` 返回明确的有序输入组合，共 1,288 条，其中 1,257 条关联 85 个现有产品配置或芯片，31 条属于 960DT 规划。设备、指令、左右输入与缩放路径共同确定一条记录。下列例子只取当前产品。

```sql
SELECT p.variant_id, t.target_id, p.left_format, p.right_format,
       i.name AS instruction, p.accumulator, p.output
FROM operand_pair AS p
JOIN hardware_product AS v ON v.id = p.variant_id
JOIN target_variant AS t ON t.variant_id = p.variant_id
JOIN instruction AS i ON i.id = p.instruction_id
WHERE t.target_id = 'gfx938'
  AND p.left_format = 'e4m3fn' AND p.right_format = 'e5m2'
  AND p.left_scheme IS NULL AND p.right_scheme IS NULL
ORDER BY p.variant_id;
```

预期返回 `bw1100`、`bw1100-96`、`bw1102`。若要求排除设计值，可在查询 `matrix_record` 时使用 `mode = 'native' AND level = 'matrix' AND proof <> 'design'`。单项依据通过 `evidence.kind` 和 `entity_id` 关联，按条目类型选 `operand_pair` 或 `matrix_record`。表结构见[数据维护](data.md#数据库结构与查询)。
