---
name: figure-label-fixer-bilingual
description: 修正科研插图中的文字标签（错拼、科学符号、单位写法），并按中文/英文/中英双语要求重排标签。用于给定原图、目标标签位置、正确文字或中英对照表时，输出修改后的可编辑图稿、标签核对结果 label_check.json 与符合 output_contract 的 result.json。
---

# 文字修正与中英双语排版（G04）

## 0. 适用与边界

**适用**：图里有文字标签需要改字、补符号、规范单位，或要出中文/英文/中英双语版本。

**只改文字，不动图形**：除目标标签外，图形结构、颜色、连线、指示关系、坐标轴刻度**一个都不许动**。

**输入已给定**：正确文字、中英对照、目标语言版本都由 `/input/case.json` 给出。**不自行翻译、不自行改写术语**。

**三条硬红线**（违反直接扣分）：
1. 不得为了缩短文字**删掉科学限定语**（如 `under 1 atm`、`at 25 °C`、`n-type`）。
2. 不得因为**任务提示词是中文**就把要求保持英文的图稿改成中文。语言版本只认 case 里的 `language` / `target_language` 字段。
3. 不得额外生成案例没要求的语言版本。

**运行时契约**（逐个确认，不要假设）：

| 项 | 位置 |
|---|---|
| 输入 | `/input/case.json`、`task.md` |
| 工作目录 | `/app/work` |
| 输出目录 | `/app/output` |
| Skill 本体 | `/skills/weekly-skill` |

---

## 1. 读输入，先建"标签账本"

读 `/input/case.json` 与 `task.md`（两个都读）。抽出：

| 清单 | 常见 key | 记什么 |
|---|---|---|
| case 标识 | `case_id` / `id` | 原样字符串 |
| 交付契约 | `output_contract` | 每个字段名 + 类型 + 必填 |
| 图稿 | `figures` / `images` / `figure` | 文件路径、数量 |
| 目标标签 | `labels` / `targets` / `edits` | 旧文字、新文字、位置/对象 |
| 中英对照 | `glossary` / `translations` / `zh_en` | 术语 → 中 / 英 |
| 语言要求 | `language` / `target_language` | `zh` / `en` / `bilingual` |
| 字体要求 | `font` / `typography` | 字体、字号、字重 |

**先把每个待改标签记成一行账本**（这是后面核对和写 label_check 的依据）：

```
{ "label_id": "L01", "old": "<原文照抄>", "new": "<case 给的正确文字>",
  "lang": "en|zh|both", "anchor": "<位置/对象描述>", "status": "pending" }
```

规则：
- `old` 必须**原样照抄**（含错别字、错误符号），这样才能核对"是否真的改了"。
- `new` **逐字复制 case 给的值**，不做任何"顺手优化"。
- case 没给的标签 → 不加入账本，**也不改**。
- 账本条目数 = 要改的标签数，记作 `n_targets`。

---

## 2. 语言版本判定（最容易错的一步）

从 case 读 `language` / `target_language`，归一化：

| case 值 | 输出要求 | 标签形态 |
|---|---|---|
| `en` / `english` / `英文` | **只英文** | 只放英文文本；即使原文是中文也换成英文 |
| `zh` / `chinese` / `中文` | **只中文** | 只放中文文本 |
| `bilingual` / `both` / `双语` / `中英` | **中英双语** | 主行 + 副行，见 §4 |
| 缺失 | 记 `MISSING`，**保持原图语言不变** | 只改文字内容，不换语言 |

**铁律**：语言判定只看 case 字段。提示词用中文、task.md 用中文，都**不构成**"要中文版"的理由。判定结果写进 `result.json.language_mode`。

---

## 3. 改字：准确优先于美观

逐条替换时按顺序检查：

1. **拼写**：`Eletrode` → `Electrode`；大小写按 case 给的写法，不擅自首字母大写。
2. **科学符号**：上下标必须真上下标，不能压平成普通字符。
   - 化学式：`CO2` → `CO₂`（U+2082）；`H2O` → `H₂O`
   - 电荷：`Fe3+` → `Fe³⁺`；`O2-` → `O²⁻`
   - 单位：`cm-2` → `cm⁻²`；`m3` → `m³`；`ug` → `µg`
   - 数学：`x2` → `x²`；`<` `>` 用原字符，不改全角
   - 箭头/符号：`->` → `→`；`~` 保持
3. **单位写法**：数值与单位之间留一个不断行空格（`0.5 M`、`25 °C`、`10 mA cm⁻²`），逗号作千分位改成空格或按 case 要求。
4. **术语**：严格用 `glossary` 给的对照，**不自创译法**。glossary 没有的术语 → 保留原文，在 `label_check` 里标 `glossary_missing`。
5. **限定语完整**：替换后逐字比对，确认没有丢 `at`、`under`、`vs.`、`n-`、`p-`、括号内条件。

**SVG 里的写法**（保持可编辑、可检索）：
```xml
<text x=".." y=".." font-size=".." text-anchor="middle">CO<tspan baseline-shift="sub">2</tspan>RR</text>
```
- 优先用 Unicode 上下标字符（`₂` `³⁺`），失败再用 `<tspan baseline-shift>`。
- **不把文字转成 path**，不栅格化。
- 一个标签就是一个 `<text>`，给稳定 `id`（`label-L01`），便于核对。

---

## 4. 排版：长标签与双语的三种解法

先量，再排。按顺序用：

**① 原位容纳**（首选）
估算文字宽度 ≈ `字符数 × 字号 × 0.62`（拉丁）/ `× 1.0`（中文）。若 ≤ 可用宽度（到最近图形或图边），原位放下，只调 `text-anchor`。

**② 自动换行**（单语言长标签）
- 只许在**语义边界**断行：空格、`/`、`)` 之后、连字符处；**绝不在单词中间或上下标内部断**。
- 最多 2–3 行；行距 = `字号 × 1.25`。
- `tspan` 逐行 `x` 对齐、`dy` 递增。
- 中文按**词组**断行（如"阴离子交换膜"不拆成"阴离子/交换/膜"以外的单位），避免单字孤行。

**③ 引线外移**（图形太挤时）
- 用 `<line>` 从标签引到对象，端点画小圆点（`r=2`）。
- 引线不得穿过其他图形或文字。
- 标签移到留白区，保持与对象**最近的合理位置**（不搬到图另一侧）。

**中英双语排布**（`bilingual`）：
| 方式 | 用法 |
|---|---|
| 上下叠放（默认） | 主行中文在上、英文在下，行距 `字号×1.3`，两句同 `text-anchor` |
| 同基线并排 | 仅当两者都很短（合计 ≤ 可用宽度）时用，中间空 1 个全角空格 |
| 分行编号 | 图例类长文本用，中文块 + 英文块之间留 `字号×0.8` |

双语必须**都可见**：不许把一种语言缩到 6px 凑数，两行字号比不超过 1.25:1。

**禁止清单**：
- 文字压到图形上（覆盖箭头、电极、曲线）
- 文字互相重叠
- 字号 < 12（1200 宽画布基准）或比原标签小 40% 以上
- 文字超出画布边界
- 用截断（`...`）代替换行

---

## 5. 输出与自检

**必须产出**：
- `figures/<原名或 figN>.svg`（或 case 要求格式）— 改好的图稿，图形部分零改动
- `label_check.json` — 标签核对结果，每条含 `label_id / old / new / rendered / status / note`
- `result.json` — 含 `case_id`，并逐字满足 `output_contract`

**图形不变性的机械检查**（必做）：
把原图与输出图的**非文字部分**做比对：
```bash
# 取原图所有非文字元素
grep -oE '<(rect|circle|path|line|polygon|ellipse|polyline)[^>]*' old.svg | sort > /tmp/old.shape
grep -oE '<(rect|circle|path|line|polygon|ellipse|polyline)[^>]*' new.svg | sort > /tmp/new.shape
diff /tmp/old.shape /tmp/new.shape && echo "SHAPES-IDENTICAL"
```
- 允许的差异：仅新增引线 `<line>`（且必须在 `label_check` 里登记其用途）。
- 其余任何图形差异 → 回退重做。

**文字核对**：
- `label_check` 每条 `status` ∈ `{fixed, unchanged_ok, glossary_missing, failed}`。
- `rendered` 写**实际写进 SVG 的文本**（去掉 tspan 后合并），用于"是否真的改了"的核对。
- 上下标必须体现在 `rendered` 里（如 `CO₂RR`）。

---

## 6. 写 result.json

- 以 `reference/result_template.json` 为骨架，删占位键，补契约键。
- 必含：`case_id`、`language_mode`、`figures`、`label_check`（路径或内联）、`limitations`。
- 契约里的字段名**逐字复制**，不翻译、不合并。
- 路径必须真实存在；不得编造分数或没做过的检查。
- 不得出现账号、密码、令牌、API Key。

---

## 7. 预算纪律（64 次请求 / 900 秒）

读输入 ≤3 → 建账本 1 → 改字+排版（每图 1–2）→ 不变性检查 1 → 写 result 1。
不反复重排同一张图；不加装饰；不为审美迭代。**改对一次，检查一次，收工。**

---

## 8. 缺省与决策规则

| 情况 | 处理 |
|---|---|
| case 没给目标语言 | 保持原图语言，只改文字内容 |
| case 没给正确文字，只给了 glossary | 用 glossary 机械替换，`status=fixed` + `note=glossary_only` |
| glossary 缺术语 | 保留原文 + `glossary_missing`，记入 limitations |
| 原标签已是正确文字 | `status=unchanged_ok`，不动它 |
| 标签位置没给 | 在原 `<text>` 的 x/y 原位改，必要时按 §4 换行 |
| 双语但两行放不下 | 用引线外移；仍不行 → 加 1 行宽度，不缩字号 |
| 原图是位图（非 SVG） | 用生图模型 inpaint 文字区域；**图形区域不重绘**，在 limitations 说明 |
| 字体未指定 | 沿用原图 `font-family`，没有则 `sans-serif` |

---

## 9. 文件导航

| 文件 | 用途 |
|---|---|
| `reference/label_rules.md` | 符号/单位/拼写对照表、双语排版细则、断行规则 |
| `reference/checklists.md` | 开工前 / 每图 / 收工前 三套勾选表 |
| `reference/result_template.json` | result.json 骨架 |
| `reference/label_check.example.json` | label_check.json 完整示例 |
| `assets/label_example.svg` | 改字 + 双语排版的 SVG 范式（含 tspan 上下标、换行、引线） |
| `scripts/check_labels.mjs` | 自检脚本：图形不变性、文字准确性、溢出与重叠粗检 |