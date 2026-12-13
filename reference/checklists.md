# 三套勾选表

逐条落笔（在 `/app/work/checklist.md` 打勾），不许心里过一遍就完。

---

## 表 1：开工前（读完输入立刻做）

- [ ] `/input/case.json` 已读，`case_id` 原样抄下 = __________
- [ ] `task.md` 已读
- [ ] `output_contract` 每个字段名已逐字抄进交付清单
- [ ] 图稿清单已列：数量 = ____，格式（svg/png）= ____
- [ ] 目标标签账本已建，条目数 `n_targets` = ____
- [ ] 每条账本都有 `old`（原样照抄）+ `new`（case 给的正确文字）
- [ ] **语言版本已判定**：`language_mode` = zh / en / bilingual / MISSING
- [ ] 语言判定只依据 case 字段，**没有**看提示词语言
- [ ] glossary 已收录；缺术语的地方已标 `glossary_missing`
- [ ] 字体要求已记录（字体族 / 字号 / 字重）
- [ ] 任务类型已判定：T1 只改字 / T2 双语排版 / T3 长标签换行 / T4 位图 inpaint

---

## 表 2：每张图（改完立刻做）

**文字准确性**
- [ ] 每个目标标签的 `rendered` 与 `new` **逐字一致**（含大小写、空格、标点）
- [ ] 上下标已正确呈现（`CO₂`、`cm⁻²`、`Fe³⁺`），没有压平成 `CO2`
- [ ] 数值与单位之间有空格（`0.5 M`、`25 °C`）
- [ ] 科学限定语**一个没少**（`at`、`under`、`n-`、括号内条件）
- [ ] 术语与 glossary 一致，无自创译法

**语言版本**
- [ ] 输出语言 = `language_mode` 要求（en 图里无中文 / zh 图里无英文 / 双语两者都在）
- [ ] 没有生成案例未要求的额外语言版本
- [ ] 双语两块字号比 ≤ 1.25:1，且都 ≥ 12px

**排版**
- [ ] 每个标签估算宽度 ≤ 可用宽度（或已换行/外移）
- [ ] 断行只在语义边界（词边界/空格/括号后），无单词中间断、无中文单字孤行
- [ ] 行数 ≤ 3（单语言）/ ≤ 4（双语）
- [ ] 行距 = 字号 × 1.25（±10%）
- [ ] 标签包围盒与图形不相交
- [ ] 标签之间不重叠（间隙 ≥ 0.5 字号）
- [ ] 全部落在 viewBox 内
- [ ] 引线（若有）未穿过图形或文字，端点有小圆点

**图形不变性**
- [ ] 图形元素（rect/circle/path/line/...）与原图**逐条一致**
- [ ] 无新增图形（引线除外，且已在 label_check 登记）
- [ ] 颜色、线宽、坐标未变
- [ ] 箭头/指示关系方向未变

---

## 表 3：收工前（写 result.json 之前）

- [ ] 图稿文件存在，数量 = 输入数量
- [ ] 图形不变性检查已跑（`scripts/check_labels.mjs` 或手工 diff），结果记录
- [ ] `label_check.json` 存在，覆盖全部 `n_targets`
- [ ] 每条 `status` ∈ `{fixed, unchanged_ok, glossary_missing, failed}`
- [ ] `result.json` 存在，含 `case_id`
- [ ] `result.json` 覆盖 `output_contract` **每一个**字段，值真实（路径能打开）
- [ ] `result.json` 含 `language_mode`，值与表 1 判定一致
- [ ] `result.json` 不含账号/密码/令牌/API Key
- [ ] 不含编造的分数或未做过的检查
- [ ] `limitations` 写清：位图 inpaint、glossary 缺失、未验证项
- [ ] 提交包内无二进制文件（PNG/PDF 只在 `/app/output`）

---

## 失败处理

任一 FAIL → 修**一次** → 重跑表 3。
仍 FAIL → 写进 `result.json.limitations`，**不许改写成 pass**。