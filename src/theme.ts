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
  "未来函数",
  "数据泄露",
  "致命坑",
  "隐藏细节",
  "对不上",
  "缺失值",
  "bfill",
  "NaN",
  "NaT",
  "翻车",
  "空洞",
  "断点",
  "泄露",
];

const EMERALD_TERMS = [
  "pd.to_datetime",
  "to_datetime",
  "min_periods",
  "pct_change",
  "interpolate",
  "expanding",
  "resample",
  "rolling",
  "dropna",
  "fillna",
  "notna",
  "ffill",
  "shift",
  "diff",
  "isna",
  "ewm",
  "安全铁律",
  "全部打通",
  "精准定位",
  "平滑补全",
  "自动忽略",
  "无偏样本标准差",
];

const AMBER_TERMS = [
  "DatetimeIndex",
  "subset",
  "window",
  "limit",
  "ddof",
  "axis",
  "how",
  "std",
  "mean",
  "sum",
  "滑动窗口",
  "扩展窗口",
  "指数加权",
  "指数衰减",
  "标准差",
  "涨跌幅",
  "重采样",
  "第一步",
  "第二步",
  "第三步",
  "第四步",
  "第一类",
  "第二类",
  "第三类",
  "第四集",
  "四大核心",
];

const CYAN_TERMS = [
  "Pandas",
  "NumPy",
  "DataFrame",
  "Series",
  "时间序列",
  "时间索引",
  "序列移位",
  "数据清洗",
  "窗口计算",
  "特征工程",
  "性能优化",
  "速查卡",
  "插值",
];

export type HighlightKind = "none" | "crimson" | "emerald" | "amber" | "cyan";

export function classifyToken(raw: string): HighlightKind {
  const t = raw.trim();
  if (!t) return "none";

  // Longest / most specific terms checked first
  if (
    t.includes("未来函数") ||
    t.includes("数据泄露") ||
    t.includes("bfill") ||
    t === "NaN" ||
    t === "NaT"
  ) {
    return "crimson";
  }
  if (
    t.includes("to_datetime") ||
    t.includes("min_periods") ||
    t.includes("pct_change") ||
    t.includes("interpolate") ||
    t.includes("expanding") ||
    t.includes("resample") ||
    t.includes("rolling") ||
    t.includes("dropna") ||
    t.includes("fillna") ||
    t.includes("ffill")
  ) {
    return "emerald";
  }
  if (t.includes("DatetimeIndex") || t.includes("ddof")) {
    return "amber";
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
