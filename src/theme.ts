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
export const MONO_FAMILY = "'JetBrains Mono', 'Cascadia Code', 'Consolas', 'NotoSansSC', monospace";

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
  "致命大坑",
  "交易成本",
  "纸上富贵",
  "最大回撤",
  "动态回撤",
  "回测生死线",
  "偷吃",
  "算串",
  "写混",
  "亏钱",
  "滑点",
  "手续费",
  "大坑",
];

const EMERALD_TERMS = [
  "pct_change",
  "sort_values",
  "expanding",
  "transform",
  "cumprod",
  "groupby",
  "rolling",
  "category",
  "PyArrow",
  "signal",
  "shift",
  "pivot",
  "corr",
  "rank",
  "diff",
  "abs",
  "ewm",
  "向量化",
  "彻底打通",
  "经得起实盘检验",
  "铁律",
];

const AMBER_TERMS = [
  "ticker",
  "ddof",
  "min",
  "max",
  "std",
  "ret",
  "dt",
  "累计净值",
  "夏普比率",
  "相关性矩阵",
  "强弱百分位",
  "持仓信号",
  "日收益率",
  "换手率",
  "换手成本",
  "第一步",
  "第二步",
  "第三步",
  "第四步",
  "第一种",
  "第二种",
  "第六集",
  "第七集",
  "下一集",
  "五十倍",
  "百万行",
];

const CYAN_TERMS = [
  "Pandas",
  "实战手把手",
  "策略回测",
  "行情分析",
  "行情面板",
  "双维信号",
  "绩效三件套",
  "长表转宽表",
  "多因子策略",
  "极限优化",
  "速查卡",
  "全市场截面",
];

export type HighlightKind = "none" | "crimson" | "emerald" | "amber" | "cyan";

export function classifyToken(raw: string): HighlightKind {
  const t = raw.trim();
  if (!t) return "none";

  // Longest / most specific terms checked first
  if (
    t.includes("未来函数") ||
    t.includes("致命大坑") ||
    t.includes("最大回撤") ||
    t.includes("回测生死线")
  ) {
    return "crimson";
  }
  if (
    t.includes("pct_change") ||
    t.includes("sort_values") ||
    t.includes("expanding") ||
    t.includes("transform") ||
    t.includes("cumprod") ||
    t.includes("groupby") ||
    t.includes("rolling") ||
    t.includes("category") ||
    t.includes("PyArrow")
  ) {
    return "emerald";
  }
  if (t.includes("夏普比率") || t.includes("累计净值") || t.includes("相关性矩阵") || t.includes("ddof")) {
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
