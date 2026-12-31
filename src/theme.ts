import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

export const COLORS = {
  bg: "#060b16",
  bgSoft: "#0b1120",
  card: "rgba(11, 17, 32, 0.9)",
  cardSolid: "#0b1120",
  cardBorder: "rgba(148, 163, 184, 0.22)",
  text: "#f8fafc",
  muted: "#94a3b8",
  dim: "#64748b",
  emerald: "#34d399",
  emeraldGlow: "rgba(52, 211, 153, 0.35)",
  amber: "#fbbf24",
  amberGlow: "rgba(251, 191, 36, 0.35)",
  cyan: "#38bdf8",
  cyanGlow: "rgba(56, 189, 248, 0.35)",
  crimson: "#f43f5e",
  crimsonGlow: "rgba(244, 63, 94, 0.35)",
  violet: "#818cf8",
};

export const FONT_FAMILY = "'NotoSansSC', 'Microsoft YaHei', sans-serif";
export const MONO_FAMILY = "'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace";

export function useNotoFont(): boolean {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Loading NotoSansSC-VF font"));

  useEffect(() => {
    let cancelled = false;
    const face = new FontFace(
      "NotoSansSC",
      `url(${staticFile("fonts/NotoSansSC-VF.ttf")})`,
      { weight: "100 900", style: "normal" }
    );
    face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        if (!cancelled) {
          setReady(true);
          continueRender(handle);
        }
      })
      .catch((err) => {
        console.error("Font load error:", err);
        if (!cancelled) {
          setReady(true);
          continueRender(handle);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [handle]);

  return ready;
}

const CRIMSON_TERMS = [
  "MergeError",
  "笛卡尔积",
  "行数爆炸",
  "内存瞬间爆掉",
  "重复翻倍",
  "多对多",
  "隐蔽大坑",
  "线上事故",
  "直接报错",
  "NaN",
  "空值",
  "传染",
  "缺失",
  "爆掉",
  "大坑",
  "报错",
  "重复",
  "硬加",
];

const EMERALD_TERMS = [
  "fill_value",
  "ignore_index",
  "pivot_table",
  "reset_index",
  "set_index",
  "many_to_one",
  "one_to_one",
  "validate",
  "aggfunc",
  "pd.merge",
  "pd.concat",
  "pd.melt",
  "left_on",
  "right_on",
  "id_vars",
  "groupby",
  "transform",
  "apply",
  "agg",
  "原地拦停",
  "自动聚合",
  "优雅避坑",
  "干净利落",
  "全部打通",
  "一键折叠",
  "一键打平",
  "精准定位",
  "重置连续行号",
  "补齐",
  "防爆",
  "避坑",
];

const AMBER_TERMS = [
  "axis=0",
  "axis=1",
  "inner",
  "left",
  "right",
  "outer",
  "columns",
  "values",
  "index",
  "sum",
  "mean",
  "True",
  "行标签",
  "列标签",
  "行号",
  "纵向",
  "横向",
  "交集",
  "并集",
  "元组",
  "第二集",
  "第三集",
  "下一集",
  "十万行",
  "两行",
  "四行",
  "四种方式",
  "四大核心",
];

const CYAN_TERMS = [
  "Pandas",
  "DataFrame",
  "Series",
  "MultiIndex",
  "Excel",
  "SQL",
  "merge",
  "concat",
  "pivot",
  "melt",
  "add",
  "索引自动对齐",
  "自动对齐",
  "索引对齐",
  "索引重塑",
  "多层索引",
  "多表合并",
  "数据重塑",
  "长宽表互转",
  "长表转宽表",
  "宽表转长表",
  "透视宽表",
  "分组运算",
  "关联键",
  "速查卡",
  "索引",
];

export type HighlightKind = "none" | "crimson" | "emerald" | "amber" | "cyan";

export function classifyToken(raw: string): HighlightKind {
  const t = raw.trim();
  if (!t) return "none";

  // Longest / most specific terms checked first
  if (t.includes("MergeError") || t.includes("笛卡尔积") || t.includes("行数爆炸") || t === "NaN") {
    return "crimson";
  }
  if (
    t.includes("fill_value") ||
    t.includes("ignore_index") ||
    t.includes("pivot_table") ||
    t.includes("reset_index") ||
    t.includes("set_index") ||
    t.includes("validate") ||
    t.includes("one_to_one") ||
    t.includes("many_to_one") ||
    t.includes("aggfunc") ||
    t.includes("left_on") ||
    t.includes("right_on") ||
    t.includes("id_vars") ||
    t.includes("pd.merge") ||
    t.includes("pd.concat") ||
    t.includes("pd.melt")
  ) {
    return "emerald";
  }

  for (const w of CRIMSON_TERMS) {
    if (t.includes(w)) return "crimson";
  }
  for (const w of EMERALD_TERMS) {
    if (t.includes(w)) return "emerald";
  }
  for (const w of CYAN_TERMS) {
    if (t.includes(w)) return "cyan";
  }
  for (const w of AMBER_TERMS) {
    if (t.includes(w)) return "amber";
  }
  if (/^\d+(\.\d+)?$/.test(t)) return "amber";
  return "none";
}

export function highlightColor(kind: HighlightKind): string {
  switch (kind) {
    case "crimson":
      return COLORS.crimson;
    case "emerald":
      return COLORS.emerald;
    case "amber":
      return COLORS.amber;
    case "cyan":
      return COLORS.cyan;
    default:
      return COLORS.text;
  }
}
