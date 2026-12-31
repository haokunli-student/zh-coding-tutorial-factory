import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_AGG = cueFrame(WORDS, "先看", 220);
const CUE_MULTI_AGG = cueFrame(WORDS, "不同列", 380);
const CUE_TRANSFORM = cueFrame(WORDS, "再看", 620);
const CUE_USECASE = cueFrame(WORDS, "组内去均值", 840);

const CODE_LINES = [
  "# 1. agg：每组压成 1 行（行数变少，出汇总报表）",
  'summary = df.groupby("dept").agg(',
  '    total_sales=("sales", "sum"),',
  '    avg_price=("price", "mean"),',
  ")",
  "",
  "# 2. transform：广播回原表形状（行数不变，直接加新列）",
  'grp_mean = df.groupby("dept")["sales"].transform("mean")',
  'df["centered"] = df["sales"] - grp_mean          # 组内去均值',
  'df["zscore"] = df.groupby("dept")["sales"].transform(',
  "    lambda x: (x - x.mean()) / x.std()           # 组内标准化",
  ")",
  'df["share"] = df["sales"] / df.groupby("dept")["sales"].transform("sum")',
];

const RAW_ROWS = [
  { dept: "AI", sales: 100, mean: 150, share: "33%" },
  { dept: "AI", sales: 200, mean: 150, share: "67%" },
  { dept: "Fin", sales: 60, mean: 90, share: "33%" },
  { dept: "Fin", sales: 120, mean: 90, share: "67%" },
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();

  const isTransform = frame >= CUE_TRANSFORM;

  let visibleLines = 5;
  if (frame >= CUE_TRANSFORM) visibleLines = 9;
  if (frame >= CUE_USECASE) visibleLines = 13;

  let activeLines: number[] = [];
  if (frame >= CUE_USECASE) activeLines = [9, 10, 11, 12, 13];
  else if (frame >= CUE_TRANSFORM) activeLines = [7, 8];
  else if (frame >= CUE_MULTI_AGG) activeLines = [3, 4];
  else if (frame >= CUE_AGG) activeLines = [1, 2];

  const accent = isTransform ? COLORS.emerald : COLORS.amber;

  return (
    <SceneLayout
      accent={accent}
      badge="02 / AGG vs TRANSFORM"
      title={
        <>
          最高频考点：<span style={{ color: COLORS.amber }}>agg 压缩行数</span> vs{" "}
          <span style={{ color: COLORS.emerald }}>transform 保持原状</span>
        </>
      }
      subtitle="判断标准只有一条：结果需要汇总成每组 1 行，还是广播回原表新增列？"
    >
      {/* Left Visual: Row Shape Comparison */}
      <div
        style={{
          flex: 0.96,
          borderRadius: 22,
          background: COLORS.card,
          border: `1.5px solid ${COLORS.cardBorder}`,
          padding: "22px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
        }}
      >
        {/* Mode Switch Tabs */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              background: !isTransform ? "rgba(251,191,36,0.18)" : "rgba(30,41,59,0.5)",
              border: `1.5px solid ${!isTransform ? COLORS.amber : "rgba(148,163,184,0.2)"}`,
              fontFamily: MONO_FAMILY,
              fontSize: 19,
              fontWeight: 900,
              color: !isTransform ? COLORS.amber : COLORS.muted,
              textAlign: "center",
            }}
          >
            .agg() · 4 行 → 2 行
          </div>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              background: isTransform ? "rgba(52,211,153,0.18)" : "rgba(30,41,59,0.5)",
              border: `1.5px solid ${isTransform ? COLORS.emerald : "rgba(148,163,184,0.2)"}`,
              fontFamily: MONO_FAMILY,
              fontSize: 19,
              fontWeight: 900,
              color: isTransform ? COLORS.emerald : COLORS.muted,
              textAlign: "center",
            }}
          >
            .transform() · 4 行 → 4 行
          </div>
        </div>

        {!isTransform ? (
          /* agg visual */
          <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1, justifyContent: "center" }}>
            <div style={{ fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: 800, color: COLORS.muted }}>
              输入原表（4 行）→ 按 dept 压缩聚合（2 行汇总）
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {["dept", "total_sales", "avg_price"].map((h) => (
                <div key={h} style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: COLORS.amber, textAlign: "center", padding: "8px 0", borderRadius: 9, background: "rgba(15,23,42,0.9)" }}>
                  {h}
                </div>
              ))}
            </div>
            {[
              { dept: "AI", sum: "300", avg: "150.0" },
              { dept: "Fin", sum: "180", avg: "90.0" },
            ].map((r) => (
              <div key={r.dept} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: COLORS.cyan, textAlign: "center", padding: "16px 0", borderRadius: 10, background: "rgba(251,191,36,0.14)", border: `1.5px solid ${COLORS.amber}` }}>{r.dept}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: COLORS.text, textAlign: "center", padding: "16px 0", borderRadius: 10, background: "rgba(251,191,36,0.14)", border: `1.5px solid ${COLORS.amber}` }}>{r.sum}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: COLORS.emerald, textAlign: "center", padding: "16px 0", borderRadius: 10, background: "rgba(251,191,36,0.14)", border: `1.5px solid ${COLORS.amber}` }}>{r.avg}</div>
              </div>
            ))}
            <div style={{ padding: "12px 16px", borderRadius: 12, background: "rgba(251,191,36,0.12)", border: "1.5px solid rgba(251,191,36,0.45)", fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: 800, color: COLORS.amber, textAlign: "center" }}>
              支持不同列算不同指标，一键出汇总报表！
            </div>
          </div>
        ) : (
          /* transform visual */
          <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1, justifyContent: "center" }}>
            <div style={{ display: "grid", gridTemplateColumns: "0.8fr 0.9fr 1fr 1fr", gap: 7 }}>
              {["dept", "sales", "grp_mean", "share"].map((h, i) => (
                <div key={h} style={{ fontFamily: MONO_FAMILY, fontSize: 15, fontWeight: 900, color: i >= 2 ? COLORS.emerald : COLORS.amber, textAlign: "center", padding: "8px 0", borderRadius: 8, background: "rgba(15,23,42,0.9)" }}>
                  {h}
                </div>
              ))}
            </div>
            {RAW_ROWS.map((r, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "0.8fr 0.9fr 1fr 1fr", gap: 7 }}>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: COLORS.cyan, textAlign: "center", padding: "11px 0", borderRadius: 9, background: "rgba(30,41,59,0.7)" }}>{r.dept}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: COLORS.text, textAlign: "center", padding: "11px 0", borderRadius: 9, background: "rgba(30,41,59,0.7)" }}>{r.sales}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: COLORS.emerald, textAlign: "center", padding: "11px 0", borderRadius: 9, background: "rgba(52,211,153,0.16)", border: `1.5px solid ${COLORS.emerald}` }}>{r.mean}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: COLORS.amber, textAlign: "center", padding: "11px 0", borderRadius: 9, background: "rgba(251,191,36,0.14)", border: "1.5px solid rgba(251,191,36,0.5)" }}>{r.share}</div>
              </div>
            ))}
            <div style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(52,211,153,0.12)", border: "1.5px solid rgba(52,211,153,0.45)", fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.emerald, textAlign: "center" }}>
              广播回 4 行原表 · 组内去均值 / Z-score / 组占比一步到位
            </div>
          </div>
        )}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="02_agg_vs_transform.py"
          badge={isTransform ? "transform (行数不变)" : "agg (每组 1 行)"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.52}
          output={
            isTransform
              ? ["len(df) == 4  # 形状不变，直接挂载为新特征列"]
              : ["summary.shape -> (2, 2)  # 每组压缩成 1 行"]
          }
        />
      </div>
    </SceneLayout>
  );
};
