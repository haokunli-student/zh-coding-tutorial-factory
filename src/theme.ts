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
  "groupby.apply",
  "性能大坑",
  "慢几十倍",
  "逐组循环",
  "绝对别用",
  "卡你几秒钟",
  "lambda",
  "apply",
  "黑盒",
  "大坑",
  "乱用",
  "最慢",
  "丢掉",
];

const EMERALD_TERMS = [
  "pct_change",
  "transform",
  "pd.qcut",
  "pd.cut",
  "groupby",
  "qcut",
  "rank",
  "agg",
  "向量化加速",
  "内置向量化",
  "向量化",
  "广播回原表",
  "行数不变",
  "一模一样",
  "一步到位",
  "精准算",
  "彻底打通",
  "绝不写混",
  "性能铁律",
  "几毫秒",
  "王牌",
];

const AMBER_TERMS = [
  "Split-Apply-Combine",
  "Split",
  "Apply",
  "Combine",
  "Z-score",
  "mean",
  "sum",
  "行数变少",
  "压缩成一行",
  "等宽切分",
  "等频切分",
  "分位数",
  "组内排名",
  "组内占比",
  "组内去均值",
  "标准化",
  "涨跌幅",
  "第三集",
  "第四集",
  "下一集",
  "第一步",
  "第二步",
  "第三步",
  "十万行",
  "四大核心",
];

const CYAN_TERMS = [
  "Pandas",
  "Python",
  "DataFrame",
  "Series",
  "cut",
  "分组运算",
  "黄金流水线",
  "离散化分箱",
  "数值分箱",
  "用户分层",
  "特征工程",
  "滑动窗口",
  "序列移位",
  "缺失值处理",
  "时间序列",
  "速查卡",
  "分组键",
  "分箱",
];

export type HighlightKind = "none" | "crimson" | "emerald" | "amber" | "cyan";

export function classifyToken(raw: string): HighlightKind {
  const t = raw.trim();
  if (!t) return "none";

  // Longest / most specific terms checked first
  if (t.includes("groupby.apply") || t.includes("性能大坑") || t.includes("lambda")) {
    return "crimson";
  }
  if (
    t.includes("pct_change") ||
    t.includes("transform") ||
    t.includes("pd.qcut") ||
    t.includes("pd.cut") ||
    t.includes("qcut") ||
    t.includes("groupby")
  ) {
    return "emerald";
  }
  if (t === "Apply" || t.includes("Split") || t.includes("Combine")) {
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
