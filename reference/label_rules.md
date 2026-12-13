# 文字修正与双语排版细则

`SKILL.md` 给流程，本文给可查表。

---

## A. 拼写与符号对照表

### A1. 常见拼写错误（左错右对）

| 错误 | 正确 | 备注 |
|---|---|---|
| `Eletrode` / `electrod` | `Electrode` | |
| `Membrain` / `membran` | `Membrane` | |
| `Catalist` / `Catayst` | `Catalyst` | |
| `Anlyte` / `Anolite` | `Anolyte` | |
| `Catholyte` 误写 `Catholit` | `Catholyte` | |
| `Voltge` / `Voltage` 误 `Volt` | `Voltage` | |
| `Currnet` / `Curren` | `Current` | |
| `Effciency` / `Efficiency` 误 `Efficency` | `Efficiency` | |
| `Tempreture` / `Tempreature` | `Temperature` | |
| `Pressure` 误 `Presure` | `Pressure` | |
| `Diffusion` 误 `Difusion` | `Diffusion` | |
| `Reaction` 误 `Reacion` | `Reaction` | |
| `Electrolyte` 误 `Electrolite` | `Electrolyte` | |
| `Interface` 误 `Interfase` | `Interface` | |
| `Potential` 误 `Potencial` | `Potential` | |
| `Concentration` 误 `Concentraion` | `Concentration` | |
| `Anode`/`Cathode` 互换 | 按 case/glossary | **语义错误，最严重** |
| `Oxidation` 误 `Oxydation` | `Oxidation` | |
| `Reduction` 误 `Reducion` | `Reduction` | |

> 拼写修正是**纯机械替换**：只改字符，不改大小写风格。原文全大写就保持全大写。

### A2. 科学符号

| 场景 | 错/不规范 | 正确 | 说明 |
|---|---|---|---|
| 化学式下标 | `CO2` `H2O` `O2` | `CO₂` `H₂O` `O₂` | U+2080–2089 |
| 离子电荷 | `Fe3+` `OH-` `O2-` | `Fe³⁺` `OH⁻` `O²⁻` | 上标数字 + 上标正负号 |
| 单位负幂 | `cm-2` `mol-1` | `cm⁻²` `mol⁻¹` | |
| 单位正幂 | `m3` `cm2` | `m³` `cm²` | |
| 微 | `ug` `um` | `µg` `µm` | U+00B5 |
| 度 | `25C` `25 C` | `25 °C` | ° U+00B0，前有空格 |
| 百分 | `50%` | `50%` | 数字后**不空格** |
| 乘号 | `x` `*` | `×` | 只有"数字×数字"才是乘号；变量 x 不动 |
| 约等于 | `~` | `≈` | 若原意是 approx |
| 箭头 | `->` `-->` | `→` `⟶` | 按长度对应 |
| 正负 | `+-` | `±` | |
| 小于等于 | `<=` | `≤` | |
| 希腊字母 | `alpha` `beta` | `α` `β` | 仅当原意是符号 |
| 氧空位 | `Ov` | `Oᵥ` 或 `V_O` | 按 case 给定写法 |
| 占位 | `Vo`（钒空位） | `V_O` | 与上条区分 |

**上下标实现优先级**：
1. Unicode 字符（`₂` `³⁺`）— 首选，纯文本、可检索、不依赖渲染
2. `<tspan baseline-shift="sub|super" font-size="72%">` — Unicode 缺字时
3. **绝不**用普通字符硬凑（`CO2` 就是错的）

### A3. 单位与数值

| 规则 | 例 |
|---|---|
| 数值与单位间 1 个空格 | `0.5 M`、`10 mA cm⁻²`、`25 °C` |
| 复合单位用空格分隔分子分母 | `mA cm⁻²`（不是 `mA/cm2`，除非 case 要求斜杠） |
| 百分号紧贴数字 | `50%` |
| 千分位 | 按 case；未指定用空格 `1 000`，不用逗号 |
| 范围用 en dash | `10–20`（不是 `10-20`） |
| ± 前留空格 | `25 ± 1 °C` |
| 不缩略科学限定语 | `at 1 atm` 不许删成 `1 atm` 或省略 |

---

## B. 中英对照（术语）

**只用 case/glossary 给的对照**。下表仅当 glossary 缺失时作**最后兜底**，且必须在 `label_check` 标 `glossary_missing`。

| 中文 | English |
|---|---|
| 电极 | electrode |
| 阴极 | cathode |
| 阳极 | anode |
| 电解质 / 电解液 | electrolyte |
| 隔膜 / 膜 | membrane |
| 催化剂 | catalyst |
| 电流密度 | current density |
| 电压 | voltage |
| 过电位 | overpotential |
| 法拉第效率 | Faradaic efficiency |
| 能量效率 | energy efficiency |
| 稳定性 | stability |
| 阻抗 | impedance |
| 循环伏安 | cyclic voltammetry |
| 气体扩散电极 | gas diffusion electrode |
| 三相界面 | triple-phase boundary |
| 反应器 | reactor |
| 流量 | flow rate |
| 浓度 | concentration |
| 选择性 | selectivity |
| 转化率 | conversion |
| 产率 | yield |
| 原位 | in situ |
| 析氧反应 | oxygen evolution reaction (OER) |
| 析氢反应 | hydrogen evolution reaction (HER) |
| 氧还原反应 | oxygen reduction reaction (ORR) |
| 二氧化碳还原 | CO₂ reduction |

**双语时的写法约定**（除非 case 另有规定）：
- 中文在前、英文在后（中文观众优先）
- 英文术语**不用首字母大写**（除非是专有名词或缩写）
- 缩写首次出现给全称：`气体扩散电极（gas diffusion electrode, GDE）`

---

## C. 排版细则

### C1. 宽度估算

```
拉丁文本宽 ≈ n_chars × font_size × 0.56   （含大小写混排平均）
全大写     ≈ n_chars × font_size × 0.66
中文文本宽 ≈ n_chars × font_size × 1.00
```

可用宽度 = min(到最近图形边缘, 到画布边) − 2 × 内边距(约 8)

若 `估算宽 > 可用宽` → 进入换行/外移流程。

### C2. 断行规则

**拉丁文本**：只在下列位置断
- 空格处（最优先）
- `/`、`—`、`–` 之后
- 右括号 `)` 之后
- 连字符 `-` 之后
- **禁止**：单词中间、数字与单位之间、`±` 两侧、`×` 两侧

**中文文本**：
- 优先在词边界断（如"阴离子交换膜" → "阴离子" + "交换膜"）
- **禁止**：把单个汉字留成一行、把数字与单位拆开、把括号与内容拆开

**中英混排**：
- 中文与英文之间可断，但英文词组内部不可断
- 保持中英各自完整优先于行数少

### C3. 行数与行距

| 项 | 值 |
|---|---|
| 单语言最多行数 | 3 |
| 双语每语言最多行数 | 2（共 ≤ 4 行） |
| 行距 | `font_size × 1.25`（中文可用 1.35） |
| 双语句间距 | `font_size × 0.35` 额外加 |
| 双语字号比 | 中文:英文 ≤ 1.25 : 1（通常相同） |

### C4. 位置调整优先级

1. **原位**：不改坐标，只换行 / 改 `text-anchor`
2. **微调**：沿垂直于图形的方向平移 ≤ 2×字号
3. **引线外移**：拉 `<line>` 到留白区，端点小圆点 `r=2`
4. **降级**：以上都不行 → 缩字号，但**最低 12px**（1200 宽画布）

### C5. 遮挡检查（必须做）

输出前对每个新标签检查：
- 与任一图形元素的包围盒**不相交**
- 与其他标签的包围盒不相交（留 ≥ 0.5×字号 间隙）
- 完全落在 `viewBox` 内

粗检方法见 `scripts/check_labels.mjs`。

---

## D. 双语排版模板

### D1. 上下叠放（默认）

```xml
<text id="label-L01" x="600" y="300" text-anchor="middle"
      font-family="Arial, sans-serif" font-size="20">
  <tspan x="600" dy="0">阴极气体扩散电极</tspan>
  <tspan x="600" dy="26" font-size="18">Cathode gas diffusion electrode</tspan>
</text>
```
- 第二行 `dy = 第一行字号 × 1.3`
- 两行同 `text-anchor`（同一 x）

### D2. 并排（仅短标签）

```xml
<text x="600" y="300" text-anchor="middle" font-size="18">阴极　Cathode</text>
```
- 中间用**全角空格** `　`（U+3000）分隔
- 仅当合计估算宽 ≤ 可用宽

### D3. 图例块

```xml
<g id="legend">
  <text x="900" y="200" font-size="18">反应器　</text>
  <text x="900" y="228" font-size="18">Reactor</text>
  <line x1="880" y1="210" x2="960" y2="210" stroke="#888"/>
</g>
```

---

## E. 失败模式

| 症状 | 原因 | 修法 |
|---|---|---|
| 改了字但图形也变了 | 重画了图而非改文字 | 回退，只替换 `<text>` 内容 |
| `CO2` 仍是 `CO2` | 没做上下标 | 用 Unicode `₂` 或 tspan |
| 双语只显示一种 | 第二种语言被挤到画布外/字号过小 | 换行或引线，保 12px 下限 |
| 英文版出现中文 | 语言判定看了提示词语言 | 只看 case `language` 字段 |
| 术语自创 | 没用 glossary | 严格照抄 glossary；缺失则标 `glossary_missing` |
| 限定语丢失 | 为排版删字 | 逐字比对 new 值，不许删 |
| 标签压住图形 | 没量宽度就放 | 先估算宽度→换行→外移 |
| 中文单字孤行 | 断行不看词边界 | 按词断 |
| 引线穿过图形 | 未检查遮挡 | 绕行或改位置 |

---

## F. 位图输入的特殊处理

若原图是 PNG/JPG（非 SVG）：

1. **只**对文字区域做 inpaint/重绘，图形区域**不重新生成**。
2. 从 case 取文字框坐标（`bbox` / `position`），没有则用 OCR 定位。
3. 输入给生图模型的提示词必须包含：**only replace the text inside the marked box, keep every other pixel unchanged**。
4. 完成后做**像素级差异检查**：文字框外的区域与原因应几乎一致（允许噪声），差异过大 → 重做或如实标 `failed`。
5. 在 `result.json.limitations` 说明用了位图 inpaint，以及图形区域是否验证过。

> 本题的技能包只收文本，**不要**把 PNG 放进提交包；位图产物只写到 `/app/output`。