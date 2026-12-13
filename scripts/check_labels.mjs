#!/usr/bin/env node
// G04 自检脚本：图形不变性 + 文字准确性 + 版式粗检。
// 零依赖，只用 Node 内置模块。有 node 就跑，没有就跳过（SKILL.md §5）。
//
// 用法：
//   node scripts/check_labels.mjs --outputs /app/output --case /input/case.json
//   node scripts/check_labels.mjs --outputs . --case ./input/case.json --quiet
//
// 退出码：0 = 无 FAIL；1 = 有 FAIL。

import fs from "node:fs";
import path from "node:path";

// ---------------- CLI ----------------
const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const outDir = path.resolve(arg("outputs", "/app/output"));
const casePath = arg("case", "/input/case.json");
const quiet = argv.includes("--quiet");

const rows = [];
const fail = (m) => rows.push(["FAIL", m]);
const warn = (m) => rows.push(["WARN", m]);
const pass = (m) => rows.push(["PASS", m]);

function readJson(p) {
  if (!fs.existsSync(p)) return null;
  try {
    // 去 BOM：Windows 编辑器/Set-Content 常写 UTF-8 BOM，JSON.parse 会因此失败
    const raw = fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ---------------- 1. result.json 基本结构 ----------------
const result = readJson(path.join(outDir, "result.json"));
let caseId = null;
if (!result) {
  fail("result.json 不存在或不是合法 JSON");
} else {
  caseId = result.case_id;
  if (typeof caseId === "string" && caseId.trim()) pass(`result.json 含 case_id = ${caseId}`);
  else fail("result.json 缺少 case_id");

  if (!["zh", "en", "bilingual", "MISSING"].includes(String(result.language_mode))) {
    warn(`language_mode 值可疑：${JSON.stringify(result.language_mode)}（期望 zh/en/bilingual/MISSING）`);
  } else {
    pass(`language_mode = ${result.language_mode}`);
  }

  const blob = JSON.stringify(result);
  if (/\basp_[A-Za-z0-9_-]{12,}\b|\bhht_[A-Za-z0-9_-]{12,}\b|\bsk-[A-Za-z0-9_-]{20,}\b|Bearer\s+[A-Za-z0-9._-]{20,}/.test(blob)) {
    fail("result.json 疑似含凭证");
  } else {
    pass("result.json 未发现凭证字符串");
  }
  for (const k of Object.keys(result)) {
    if (k.startsWith("_READ_ME")) fail(`result.json 还留着模板键 ${k}`);
  }
}

// ---------------- 2. case.json 对照 ----------------
const caseData = readJson(path.resolve(casePath));
let targets = [];
if (caseData) {
  if (caseId && caseData.case_id && caseData.case_id !== caseId) {
    fail(`case_id 不一致：case.json=${caseData.case_id} result.json=${caseId}`);
  } else if (caseData.case_id) {
    pass(`case_id 与 case.json 一致（${caseData.case_id}）`);
  }
  // 目标标签：兼容多种键名
  targets =
    caseData.labels || caseData.targets || caseData.edits ||
    (caseData.edits && caseData.edits.labels) || [];
  if (!Array.isArray(targets)) targets = [];
  if (targets.length) pass(`case.json 提供 ${targets.length} 个目标标签`);
  else warn("case.json 未找到 labels/targets/edits，退化为仅检查输出自洽");
} else {
  warn(`未读到 case.json（${path.resolve(casePath)}），退化为仅检查输出自洽`);
}

// ---------------- 3. label_check.json 覆盖度 ----------------
const check = readJson(path.join(outDir, "label_check.json"));
// 标签条目允许两种布局：
//   A) 顶层 labels/items（单图，扁平）
//   B) figures[].labels（多图，按图分组）—— 多图时推荐
let items = [];
if (check) {
  const top = Array.isArray(check.labels) ? check.labels : Array.isArray(check.items) ? check.items : [];
  const nested = Array.isArray(check.figures)
    ? check.figures.flatMap((f) => (Array.isArray(f.labels) ? f.labels : []))
    : [];
  items = [...top, ...nested];
}
if (!check) {
  fail("label_check.json 不存在");
} else {
  if (!items.length) fail("label_check.json 里没有标签条目（顶层 labels 或 figures[].labels 均为空）");
  else pass(`label_check.json 有 ${items.length} 条`);

  // 每条状态合法
  const OK_STATUS = new Set(["fixed", "unchanged_ok", "glossary_missing", "failed"]);
  for (const it of items) {
    const id = it.label_id || it.id || "(未命名)";
    if (!OK_STATUS.has(String(it.status))) fail(`${id}: status 非法 ${JSON.stringify(it.status)}`);
    if (it.status === "fixed" && it.new && it.rendered) {
      const norm = (s) => String(s).replace(/\s+/g, " ").trim();
      if (!norm(it.rendered).includes(norm(it.new).split(" / ")[0])) {
        // rendered 应覆盖 new 的主行；不满足就提示
        warn(`${id}: rendered 未包含 new 的主行 —— rendered=${JSON.stringify(it.rendered).slice(0, 80)}`);
      }
    }
  }

  // 覆盖度：case 的每个目标都要在 label_check 出现
  if (targets.length) {
    const ids = new Set(items.map((i) => i.label_id || i.id));
    const missing = [];
    for (const t of targets) {
      const tid = t.label_id || t.id;
      if (tid && !ids.has(tid)) missing.push(tid);
    }
    if (missing.length) fail(`label_check 漏了 case 的目标标签：${missing.join(", ")}`);
    else pass("label_check 覆盖 case 全部目标标签");
  }

  if (check.summary) {
    const s = check.summary;
    const total = Number(s.n_targets) || 0;
    const touched = (Number(s.n_fixed) || 0) + (Number(s.n_glossary_missing) || 0) + (Number(s.n_failed) || 0);
    // n_unchanged_ok 是"检查过但无需改"的额外标签，不计入 n_targets
    if (total && touched > total) {
      warn(`summary 分类计数异常：n_fixed+glossary_missing+failed(${touched}) > n_targets(${total})`);
    } else if (total && touched < total) {
      warn(`summary 分类计数异常：n_fixed+glossary_missing+failed(${touched}) < n_targets(${total})，可能有目标未处理`);
    } else if (total) {
      pass(`summary 计数自洽：n_targets=${total}，已处理=${touched}，无需改=${Number(s.n_unchanged_ok) || 0}`);
    }
  }
}

// ---------------- 4. 图稿：图形不变性 + 文字符号 ----------------
const figuresDir = path.join(outDir, "figures");
const figures = [];
if (fs.existsSync(figuresDir)) {
  for (const name of fs.readdirSync(figuresDir)) {
    if (name.toLowerCase().endsWith(".svg")) figures.push(name);
  }
}
if (!figures.length) fail("figures/ 下没有 .svg 图稿");

const SHAPE_RE = /<(rect|circle|path|line|polygon|ellipse|polyline)\b[^>]*>/g;
const norm = (s) => s.replace(/\s+/g, " ").trim();
const shapeSignature = (svg) => {
  // 去掉 <g> 包装与 defs 内部内容，只要图形元素本身
  const defsless = svg.replace(/<defs\b[\s\S]*?<\/defs>/g, "");
  return [...defsless.matchAll(SHAPE_RE)].map((m) => norm(m[0])).sort();
};

for (const name of figures) {
  const outSvg = fs.readFileSync(path.join(figuresDir, name), "utf8");

  // 文字可编辑性
  if (!/<text\b/.test(outSvg)) fail(`${name}: 没有 <text>，文字可能被转成了路径`);
  else pass(`${name}: 含 <text>（文字可编辑）`);

  // 禁位图
  if (/<image\b/.test(outSvg)) fail(`${name}: 含 <image>（禁止位图/外链）`);
  else pass(`${name}: 无 <image>`);

  // 上下标检查：出现 CO2/H2O/cm-2 这类压平写法就提示
  const flat = [];
  const textOnly = [...outSvg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)]
    .map((m) => m[1].replace(/<[^>]+>/g, ""))
    .join(" ");
  if (/\bCO2\b/.test(textOnly)) flat.push("CO2");
  if (/\bH2O\b/.test(textOnly)) flat.push("H2O");
  if (/\bcm-?2\b/.test(textOnly)) flat.push("cm2/cm-2");
  if (/\bmA\s*\/\s*cm2\b/.test(textOnly)) flat.push("mA/cm2");
  if (flat.length) warn(`${name}: 疑似未做上下标：${flat.join(", ")}（应为 CO₂ / H₂O / cm⁻²）`);
  else pass(`${name}: 未发现压平的上下标写法`);

  // 与原图比对图形不变性（若存在 *_input.svg 或同目录 input）
  const inputCandidates = [
    path.join(figuresDir, name.replace(/\.svg$/i, "_input.svg")),
    path.join(outDir, "figures", "input", name),
    path.join(outDir, "input", name),
  ];
  const inPath = inputCandidates.find((p) => fs.existsSync(p));
  if (!inPath) {
    warn(`${name}: 未找到对应原图（${inputCandidates[0].replace(outDir, ".")} 等），跳过图形不变性比对`);
    continue;
  }
  const inSvg = fs.readFileSync(inPath, "utf8");
  const a = shapeSignature(inSvg);
  const b = shapeSignature(outSvg);
  const removed = a.filter((x) => !b.includes(x));
  const added = b.filter((x) => !a.includes(x));

  // 允许新增 line（引线）与 r<=2 的小圆点（引线端点），但必须在 label_check 登记
  const registeredLines = new Set();
  if (check) {
    for (const f of (check.figures || [])) {
      for (const ae of (f.added_elements || [])) {
        if (ae.type === "line" && ae.id) registeredLines.add(ae.id);
      }
    }
  }
  const isLeaderArtifact = (s) => {
    if (/^<line\b/.test(s)) return true;
    const r = s.match(/\br="([\d.]+)"/);
    if (/^<circle\b/.test(s) && r && Number(r[1]) <= 2) return true; // 引线端点小圆点
    return false;
  };

  if (removed.length) {
    fail(`${name}: 图形元素被删除/改动 ${removed.length} 处 —— 改字任务不允许动图形`);
  } else if (added.length) {
    const allLeader = added.every(isLeaderArtifact);
    if (allLeader && registeredLines.size) {
      pass(`${name}: 原图形零改动；新增 ${added.length} 个引线元素（已登记）`);
    } else if (allLeader) {
      warn(`${name}: 原图形零改动，但新增了 ${added.length} 个引线元素，未在 label_check.figures[].added_elements 登记`);
    } else {
      const nonLeader = added.filter((s) => !isLeaderArtifact(s));
      fail(`${name}: 新增了非引线图形元素 ${nonLeader.length} 处：${nonLeader.map(s=>s.slice(0,60)).join(" | ")}`);
    }
  } else {
    pass(`${name}: 图形元素与原图逐条一致（零改动）`);
  }
}

// ---------------- 5. 版式粗检：出界 ----------------
for (const name of figures) {
  const svg = fs.readFileSync(path.join(figuresDir, name), "utf8");
  const vb = svg.match(/viewBox="\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (!vb) { warn(`${name}: 无 viewBox，跳过出界检查`); continue; }
  const [, , , w, h] = vb.map(Number);
  const out = [];
  for (const m of svg.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)) {
    const attrs = m[1];
    const x = Number((attrs.match(/\bx="([-\d.]+)"/) || [])[1]);
    const y = Number((attrs.match(/\by="([-\d.]+)"/) || [])[1]);
    const fsMatch = attrs.match(/font-size="([\d.]+)"/);
    const fontSize = fsMatch ? Number(fsMatch[1]) : 16;
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

    const plain = m[2].replace(/<[^>]+>/g, "");
    const lines = plain.split("\n");
    const nChars = Math.max(...lines.map((s) => s.trim().length), 0);
    const nLines = Math.max(lines.length, 1);

    // 旋转文本：按旋转角度交换宽高轴，避免把纵向标题误判为出界
    const rot = attrs.match(/rotate\(\s*(-?[\d.]+)/);
    const angle = rot ? Number(rot[1]) : 0;
    const vertical = Math.abs(angle) > 45 && Math.abs(angle) < 135;

    const estW = nChars * fontSize * 0.6;      // 沿文本基线的长度
    const estH = nLines * fontSize * 1.25;     // 垂直基线的行高

    if (vertical) {
      // 基线沿 y 轴：占位为 (estW 高) × (estH 宽)
      const top = y - estW / 2, bottom = y + estW / 2;
      const left = x - estH / 2, right = x + estH / 2;
      if (top < 0 || bottom > h || left < 0 || right > w) {
        out.push(`纵向 x≈${Math.round(left)}..${Math.round(right)} y≈${Math.round(top)}..${Math.round(bottom)}`);
      }
    } else {
      const anchor = (attrs.match(/text-anchor="(\w+)"/) || [])[1] || "start";
      const left = anchor === "middle" ? x - estW / 2 : anchor === "end" ? x - estW : x;
      const right = left + estW;
      const top = y - fontSize;
      const bottom = y + (nLines - 1) * fontSize * 1.25;
      if (left < 0 || right > w || bottom > h || top < 0) {
        out.push(`x≈${Math.round(left)}..${Math.round(right)} y≈${Math.round(top)}..${Math.round(bottom)}`);
      }
    }
  }
  if (out.length) warn(`${name}: 疑似出界文本（粗估）：${out.slice(0, 3).join("; ")}`);
  else pass(`${name}: 未发现明显出界文本（粗估）`);
}

// ---------------- 报告 ----------------
if (!quiet) {
  const width = Math.max(...rows.map((r) => r[0].length), 4);
  for (const [lv, msg] of rows) console.log(`${lv.padEnd(width)}  ${msg}`);
}
const failures = rows.filter((r) => r[0] === "FAIL").length;
const warnings = rows.filter((r) => r[0] === "WARN").length;
console.log(`\n${rows.length} 项：${rows.length - failures - warnings} PASS / ${warnings} WARN / ${failures} FAIL`);
console.log(`输出目录：${outDir}`);
process.exit(failures ? 1 : 0);