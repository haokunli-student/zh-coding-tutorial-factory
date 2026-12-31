import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_RANK = cueFrame(WORDS, "组内排名", 220);
const CUE_PCT = cueFrame(WORDS, "涨跌幅", 320);
const CUE_CUT = cueFrame(WORDS, "等宽切分", 580);
const CUE_QCUT = cueFrame(WORDS, "等频切分", 780);

const CODE_LINES = [
  "# 1. 组内排序与环比变化率（严格组内隔离，不跨组串行）",
  'df["rk"]  = df.groupby("dept")["sales"].rank(ascending=False)',
  'df["ret"] = df.groupby("dept")["price"].pct_change()',
  "",
  "# 2. pd.cut：按数值等宽 / 自定义边界分箱",
  'pd.cut(df["age"], bins=[0, 18, 35, 60],',
  '       labels=["少年", "青年", "中年"])',
  "",
  "# 3. pd.qcut：按分位数等频分箱（每箱样本数基本相等）",
  'pd.qcut(df["score"], q=4, labels=["Q1", "Q2", "Q3", "Q4"])',
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();

  const isBinning = frame >= CUE_CUT;
  const isQcut = frame >= CUE_QCUT;

  let visibleLines = 3;
  if (frame >= CUE_CUT) visibleLines = 7;
  if (frame >= CUE_QCUT) visibleLines = 10;

  let activeLines: number[] = [];
  if (frame >= CUE_QCUT) activeLines = [9, 10];
  else if (frame >= CUE_CUT) activeLines = [5, 6, 7];
  else if (frame >= CUE_PCT) activeLines = [3];
  else if (frame >= CUE_RANK) activeLines = [1, 2];

  const accent = isQcut ? COLORS.violet : isBinning ? COLORS.amber : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="03 / RANK & BINNING"
      title={
        <>
          黄金辅助：<span style={{ color: COLORS.cyan }}>rank / pct_change</span> 与{" "}
          <span style={{ color: COLORS.amber }}>cut / qcut</span>
        </>
      }
      subtitle="组内排名与环比零串组 · 等宽切分用 cut · 等频分位数切分用 qcut"
    >
      {/* Left Visual */}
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
        {/* Top Mode Tabs */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              background: !isBinning ? "rgba(56,189,248,0.18)" : "rgba(30,41,59,0.5)",
              border: `1.5px solid ${!isBinning ? COLORS.cyan : "rgba(148,163,184,0.2)"}`,
              fontFamily: MONO_FAMILY,
              fontSize: 18,
              fontWeight: 900,
              color: !isBinning ? COLORS.cyan : COLORS.muted,
              textAlign: "center",
            }}
          >
            rank() / pct_change()
          </div>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              background: isBinning ? "rgba(251,191,36,0.18)" : "rgba(30,41,59,0.5)",
              border: `1.5px solid ${isBinning ? COLORS.amber : "rgba(148,163,184,0.2)"}`,
              fontFamily: MONO_FAMILY,
              fontSize: 18,
              fontWeight: 900,
              color: isBinning ? COLORS.amber : COLORS.muted,
              textAlign: "center",
            }}
          >
            pd.cut() / pd.qcut()
          </div>
        </div>

        {!isBinning ? (
          /* Group-isolated rank & pct_change */
          <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1, justifyContent: "center" }}>
            <div style={{ display: "grid", gridTemplateColumns: "0.8fr 0.9fr 0.9fr 1.1fr", gap: 7 }}>
              {["grp", "price", "rank()", "pct_change()"].map((h, i) => (
                <div key={h} style={{ fontFamily: MONO_FAMILY, fontSize: 15, fontWeight: 900, color: i === 2 ? COLORS.cyan : i === 3 ? COLORS.emerald : COLORS.amber, textAlign: "center", padding: "8px 0", borderRadius: 8, background: "rgba(15,23,42,0.9)" }}>
                  {h}
                </div>
              ))}
            </div>
            {[
              { g: "A", p: "100", rk: "2.0", pct: "NaN", boundary: false },
              { g: "A", p: "120", rk: "1.0", pct: "+20.0%", boundary: false },
              { g: "B", p: "80", rk: "2.0", pct: "NaN (重置!)", boundary: true },
              { g: "B", p: "100", rk: "1.0", pct: "+25.0%", boundary: false },
            ].map((r, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "0.8fr 0.9fr 0.9fr 1.1fr", gap: 7 }}>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: r.g === "A" ? COLORS.cyan : COLORS.violet, textAlign: "center", padding: "11px 0", borderRadius: 9, background: "rgba(30,41,59,0.72)" }}>{r.g}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: COLORS.text, textAlign: "center", padding: "11px 0", borderRadius: 9, background: "rgba(30,41,59,0.72)" }}>{r.p}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: COLORS.cyan, textAlign: "center", padding: "11px 0", borderRadius: 9, background: frame >= CUE_RANK && frame < CUE_PCT ? "rgba(56,189,248,0.18)" : "rgba(30,41,59,0.72)", border: `1.5px solid ${frame >= CUE_RANK && frame < CUE_PCT ? COLORS.cyan : "transparent"}` }}>{r.rk}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: r.boundary ? COLORS.amber : COLORS.emerald, textAlign: "center", padding: "11px 0", borderRadius: 9, background: frame >= CUE_PCT ? (r.boundary ? "rgba(251,191,36,0.18)" : "rgba(52,211,153,0.16)") : "rgba(30,41,59,0.72)", border: `1.5px solid ${frame >= CUE_PCT ? (r.boundary ? COLORS.amber : COLORS.emerald) : "transparent"}` }}>{r.pct}</div>
              </div>
            ))}
            <div style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(56,189,248,0.12)", border: "1.5px solid rgba(56,189,248,0.45)", fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.cyan, textAlign: "center" }}>
              B 组首行自动重置为 NaN，绝不把 A 组末尾串进 B 组！
            </div>
          </div>
        ) : (
          /* cut vs qcut visual */
          <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1, justifyContent: "center" }}>
            {/* pd.cut */}
            <div
              style={{
                borderRadius: 18,
                padding: "20px 22px",
                background: !isQcut ? "rgba(251,191,36,0.15)" : "rgba(15,23,42,0.6)",
                border: `2px solid ${!isQcut ? COLORS.amber : "rgba(148,163,184,0.2)"}`,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.amber }}>
                  pd.cut() · 等宽 / 自定义区间
                </span>
                <span style={{ fontFamily: FONT_FAMILY, fontSize: 16, fontWeight: 800, color: COLORS.amber }}>
                  宽度相等
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                {["(0, 18] 少年", "(18, 35] 青年", "(35, 60] 中年"].map((b) => (
                  <div key={b} style={{ padding: "10px 8px", borderRadius: 10, background: "#060b14", border: "1px solid rgba(251,191,36,0.45)", fontFamily: FONT_FAMILY, fontSize: 16, fontWeight: 800, color: COLORS.text, textAlign: "center" }}>
                    {b}
                  </div>
                ))}
              </div>
            </div>

            {/* pd.qcut */}
            <div
              style={{
                borderRadius: 18,
                padding: "20px 22px",
                background: isQcut ? "rgba(129,140,248,0.16)" : "rgba(15,23,42,0.6)",
                border: `2px solid ${isQcut ? COLORS.violet : "rgba(148,163,184,0.2)"}`,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.violet }}>
                  pd.qcut() · 分位数等频切分
                </span>
                <span style={{ fontFamily: FONT_FAMILY, fontSize: 16, fontWeight: 800, color: COLORS.violet }}>
                  每箱人数相等
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
                {["Q1 (25%)", "Q2 (25%)", "Q3 (25%)", "Q4 (25%)"].map((b) => (
                  <div key={b} style={{ padding: "10px 6px", borderRadius: 10, background: "#060b14", border: "1px solid rgba(129,140,248,0.5)", fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 800, color: COLORS.text, textAlign: "center" }}>
                    {b}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="03_rank_pct_binning.py"
          badge={isQcut ? "pd.qcut" : isBinning ? "pd.cut" : "rank / pct_change"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={19}
          lineHeight={1.58}
          output={
            isQcut
              ? ["Q1: 250 | Q2: 250 | Q3: 250 | Q4: 250  # 严格等频"]
              : isBinning
              ? ["age -> Categories: ['少年' < '青年' < '中年']"]
              : ["每组独立 rank & pct_change，边界自动隔断"]
          }
        />
      </div>
    </SceneLayout>
  );
};
