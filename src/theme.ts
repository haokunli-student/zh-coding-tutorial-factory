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
  "SettingWithCopyWarning",
  ".iloc",
  "iloc",
  "左闭右开",
  "链式索引",
  "链式赋值",
  "临时拷贝",
  "警告",
  "大坑",
  "改丢",
  "纹丝不动",
  "少一行",
  "多一行",
  "全盘皆错",
  "写错",
  "写混",
  "踩坑",
  "严禁",
  "and",
  "or",
  "拷贝",
  "不含",
];

const EMERALD_TERMS = [
  ".sort_values",
  "sort_values",
  ".sort_index",
  "sort_index",
  ".isin",
  "isin",
  ".copy",
  "copy",
  ".loc",
  "loc",
  "DataFrame",
  "Series",
  "原地赋值",
  "两边都包含",
  "包含",
  "超级表格",
  "一步到位",
  "断开联系",
  "隔离",
  "优雅",
  "干脆利落",
  "彻底打通",
  "绝不踩坑",
  "告别警告",
];

const AMBER_TERMS = [
  "df.index",
  "df.columns",
  "df.dtypes",
  "df.shape",
  "columns",
  "dtypes",
  "index",
  "shape",
  "右端点",
  "行标签",
  "列标签",
  "行号",
  "列号",
  "第0行",
  "第1行",
  "第2行",
  "ascending",
  "False",
  "100",
  "第一集",
  "第二集",
  "下一集",
  "四大属性",
  "四大模块",
  "两种",
  "十倍",
  "几行几列",
  "0",
  "1",
  "2",
];

const CYAN_TERMS = [
  "Pandas",
  "NumPy",
  "Python",
  "布尔掩码",
  "条件筛选",
  "多条件",
  "按位运算符",
  "小括号",
  "括号",
  "排序",
  "降序",
  "切片",
  "索引",
  "一维数组",
  "二维表格",
  "行索引",
  "自动对齐",
  "多表合并",
  "数据重塑",
  "速查卡",
  "榜一",
  "列名",
  "数据类型",
  "属性",
];

export type HighlightKind = "none" | "crimson" | "emerald" | "amber" | "cyan";

export function classifyToken(raw: string): HighlightKind {
  const t = raw.trim();
  if (!t) return "none";
  // Longest / most specific terms checked first so .iloc never falls through to .loc
  if (t.includes("SettingWithCopyWarning")) return "crimson";
  if (t.includes(".iloc") || t.includes("iloc")) return "crimson";
  if (t.includes(".loc") || t.includes("loc")) return "emerald";
  if (t.includes("sort_values") || t.includes("sort_index") || t.includes("isin") || t.includes("copy")) {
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
