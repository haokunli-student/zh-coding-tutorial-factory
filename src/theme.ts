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
  "目标泄露",
  "致命大坑",
  "面条代码",
  "异常负值",
  "链式赋值",
  "全乱套",
  "暴雷",
  "废行",
  "脏数据",
  "红线",
  "NaN",
  "虚高",
  "硬读",
];

const EMERALD_TERMS = [
  "drop_duplicates",
  "pd.read_csv",
  "many_to_one",
  "parse_dates",
  "sort_values",
  "min_periods",
  "transform",
  "category",
  "validate",
  "pd.merge",
  "usecols",
  "groupby",
  "rolling",
  "fillna",
  "dropna",
  "assign",
  "shift",
  "pipe",
  ".loc",
  "PyArrow",
  "立省七成",
  "工业级",
  "上线标准",
  "彻底防爆",
  "报错拦停",
  "隔绝当天",
  "清爽可读",
  "向量化",
];

const AMBER_TERMS = [
  "float32",
  "int32",
  "subset",
  "128兆",
  "34兆",
  "五十倍",
  "百万行",
  "第一步",
  "第二步",
  "第三步",
  "第四步",
  "第五集",
  "第六集",
  "下一集",
  "类型降精度",
  "消费占比",
  "滑动均额",
  "读表瘦身",
  "清洗防爆",
  "构造特征",
  "工程规范",
];

const CYAN_TERMS = [
  "Pandas",
  "API",
  "实战手把手",
  "模型特征表",
  "特征工程",
  "链式流水线",
  "流水线",
  "极限优化",
  "速查卡",
  "订单表",
  "用户维表",
];

export type HighlightKind = "none" | "crimson" | "emerald" | "amber" | "cyan";

export function classifyToken(raw: string): HighlightKind {
  const t = raw.trim();
  if (!t) return "none";

  // Longest / most specific terms checked first
  if (
    t.includes("目标泄露") ||
    t.includes("致命大坑") ||
    t.includes("面条代码") ||
    t.includes("异常负值") ||
    t === "NaN"
  ) {
    return "crimson";
  }
  if (
    t.includes("drop_duplicates") ||
    t.includes("pd.read_csv") ||
    t.includes("many_to_one") ||
    t.includes("parse_dates") ||
    t.includes("sort_values") ||
    t.includes("min_periods") ||
    t.includes("transform") ||
    t.includes("category") ||
    t.includes("validate") ||
    t.includes("pd.merge") ||
    t.includes("usecols") ||
    t.includes("groupby") ||
    t.includes("rolling") ||
    t.includes("assign") ||
    t.includes("pipe") ||
    t.includes("PyArrow")
  ) {
    return "emerald";
  }
  if (t.includes("float32") || t.includes("int32") || t.includes("subset")) {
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
