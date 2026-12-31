import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_SORT = cueFrame(WORDS, "严格排序", 220);
const CUE_RET = cueFrame(WORDS, "日收益率", 460);
const CUE_PIVOT = cueFrame(WORDS, "长表转宽表", 740);
const CUE_CORR = cueFrame(WORDS, "相关性矩阵", 880);

const CODE_LINES = [
  "import pandas as pd",
  "",
  "# 1. 多标的日频长表：必须先按 ticker + dt 严格排序",
  'df = df.sort_values(["ticker", "dt"])',
  "",
  "# 2. 按标的隔离计算日收益率（绝不跨标的算串！）",
  'df["ret"] = df.groupby("ticker")["close"].pct_change()',
  "",
  "# 3. 长表转宽表 + 一行算出资产相关性矩阵",
  'wide = df.pivot(index="dt", columns="ticker", values="ret")',
  "corr = wide.corr()",
];

const PANEL_ROWS = [
  { ticker: "AAPL", dt: "01-02", close: "180.0", ret: "NaN", boundary: false },
  { ticker: "AAPL", dt: "01-03", close: "185.4", ret: "+3.0%", boundary: false },
  { ticker: "NVDA", dt: "01-02", close: "500.0", ret: "NaN (重置!)", boundary: true },
  { ticker: "NVDA", dt: "01-03", close: "525.0", ret: "+5.0%", boundary: false },
];

const CORR_TICKERS = ["AAPL", "NVDA", "GLD"];
const CORR_MATRIX = [
  [1.0, 0.72, -0.18],
  [0.72, 1.0, -0.12],
  [-0.18, -0.12, 1.0],
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();

  const isCorr = frame >= CUE_PIVOT;

  let visibleLines = 4;
  if (frame >= CUE_RET) visibleLines = 7;
  if (frame >= CUE_PIVOT) visibleLines = 11;

  let activeLines: number[] = [];
  if (frame >= CUE_CORR) activeLines = [11];
  else if (frame >= CUE_PIVOT) activeLines = [9, 10];
  else if (frame >= CUE_RET) activeLines = [6, 7];
  else if (frame >= CUE_SORT) activeLines = [3, 4];

  const accent = isCorr ? COLORS.emerald : frame >= CUE_RET ? COLORS.amber : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="01 / PANEL & CORRELATION"
      title={
        <>
          行情面板：<span style={{ color: COLORS.amber }}>按标的算收益</span> +{" "}
          <span style={{ color: COLORS.emerald }}>一行出相关性矩阵</span>
        </>
      }
      subtitle="sort_values 排好序 → groupby('ticker').pct_change() → pivot().corr()"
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
        <div
          style={{
            padding: "10px 16px",
            borderRadius: 12,
            background: `${accent}1a`,
            border: `1.5px solid ${accent}66`,
            fontFamily: MONO_FAMILY,
            fontSize: 18,
            fontWeight: 900,
            color: accent,
            textAlign: "center",
          }}
        >
          {isCorr
            ? "▶ pivot(dt, ticker, ret).corr()  3×3 资产相关性热力矩阵"
            : "▶ groupby('ticker')['close'].pct_change()  严格隔离不串标"}
        </div>

        {!isCorr ? (
          /* Panel Return Table */
          <div style={{ display: "flex", flexDirection: "column", gap: 9, flex: 1, justifyContent: "center" }}>
            <div style={{ display: "grid", gridTemplateColumns: "0.9fr 0.9fr 0.9fr 1.15fr", gap: 7 }}>
              {["ticker", "dt", "close", "ret"].map((h, i) => (
                <div
                  key={h}
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 15,
                    fontWeight: 900,
                    color: i === 0 ? COLORS.cyan : i === 3 ? COLORS.emerald : COLORS.amber,
                    textAlign: "center",
                    padding: "8px 0",
                    borderRadius: 8,
                    background: "rgba(15,23,42,0.92)",
                  }}
                >
                  {h}
                </div>
              ))}
            </div>

            {PANEL_ROWS.map((r, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "0.9fr 0.9fr 0.9fr 1.15fr", gap: 7 }}>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: r.ticker === "AAPL" ? COLORS.cyan : COLORS.violet, textAlign: "center", padding: "12px 0", borderRadius: 9, background: "rgba(30,41,59,0.72)" }}>{r.ticker}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 700, color: COLORS.text, textAlign: "center", padding: "12px 0", borderRadius: 9, background: "rgba(30,41,59,0.72)" }}>{r.dt}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: COLORS.text, textAlign: "center", padding: "12px 0", borderRadius: 9, background: "rgba(30,41,59,0.72)" }}>{r.close}</div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: r.boundary ? COLORS.amber : r.ret === "NaN" ? COLORS.muted : COLORS.emerald, textAlign: "center", padding: "12px 0", borderRadius: 9, background: frame >= CUE_RET ? (r.boundary ? "rgba(251,191,36,0.18)" : "rgba(52,211,153,0.15)") : "rgba(30,41,59,0.65)", border: `1.5px solid ${frame >= CUE_RET ? (r.boundary ? COLORS.amber : COLORS.emerald) : "transparent"}` }}>{r.ret}</div>
              </div>
            ))}

            <div style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(251,191,36,0.12)", border: "1.5px solid rgba(251,191,36,0.45)", fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.amber, textAlign: "center" }}>
              NVDA 首日自动置 NaN，绝不误拿 AAPL 昨收来除！
            </div>
          </div>
        ) : (
          /* 3x3 Correlation Heatmap */
          <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1, justifyContent: "center" }}>
            <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1fr 1fr 1fr", gap: 8 }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 15, fontWeight: 800, color: COLORS.muted, textAlign: "center", padding: "8px 0" }}>
                corr()
              </div>
              {CORR_TICKERS.map((t) => (
                <div key={t} style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: COLORS.cyan, textAlign: "center", padding: "8px 0", borderRadius: 9, background: "rgba(15,23,42,0.9)" }}>
                  {t}
                </div>
              ))}
            </div>

            {CORR_MATRIX.map((row, ri) => (
              <div key={CORR_TICKERS[ri]} style={{ display: "grid", gridTemplateColumns: "0.9fr 1fr 1fr 1fr", gap: 8 }}>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: COLORS.cyan, textAlign: "center", padding: "16px 0", borderRadius: 10, background: "rgba(15,23,42,0.9)" }}>
                  {CORR_TICKERS[ri]}
                </div>
                {row.map((val, ci) => {
                  const bg =
                    val === 1
                      ? "rgba(56,189,248,0.22)"
                      : val > 0.5
                      ? "rgba(251,191,36,0.22)"
                      : "rgba(52,211,153,0.22)";
                  const col =
                    val === 1 ? COLORS.cyan : val > 0.5 ? COLORS.amber : COLORS.emerald;
                  return (
                    <div
                      key={ci}
                      style={{
                        fontFamily: MONO_FAMILY,
                        fontSize: 20,
                        fontWeight: 900,
                        color: col,
                        textAlign: "center",
                        padding: "16px 0",
                        borderRadius: 10,
                        background: bg,
                        border: `1.5px solid ${col}66`,
                      }}
                    >
                      {val > 0 && val < 1 ? `+${val.toFixed(2)}` : val.toFixed(2)}
                    </div>
                  );
                })}
              </div>
            ))}

            <div style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(52,211,153,0.12)", border: "1.5px solid rgba(52,211,153,0.45)", fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.emerald, textAlign: "center" }}>
              科技股高度正相关 (+0.72) · 黄金 GLD 负相关 (-0.18) 可做对冲！
            </div>
          </div>
        )}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="01_panel_and_corr.py"
          badge={isCorr ? "pivot().corr()" : "groupby.pct_change"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={
            isCorr
              ? ["corr.loc['AAPL', 'NVDA'] -> +0.72 | ['AAPL', 'GLD'] -> -0.18"]
              : ["Per-ticker returns computed safely (0 cross-ticker bleed)"]
          }
        />
      </div>
    </SceneLayout>
  );
};
