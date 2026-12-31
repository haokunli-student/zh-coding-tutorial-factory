import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_TIME = cueFrame(WORDS, "第一种", 200);
const CUE_SIGNAL = cueFrame(WORDS, "持仓信号", 440);
const CUE_CROSS = cueFrame(WORDS, "第二种", 560);
const CUE_RANK = cueFrame(WORDS, "强弱百分位", 760);

const CODE_LINES = [
  "# 1. 纵向时间维：groupby('ticker') 算快慢均线趋势",
  'g = df.groupby("ticker")["close"]',
  'df["ma5"]  = g.transform(lambda s: s.rolling(5).mean())',
  'df["ma20"] = g.transform(lambda s: s.ewm(span=20).mean())',
  'df["signal"] = (df["ma5"] > df["ma20"]).astype("int8")',
  "",
  "# 2. 横向截面维：groupby('dt') 算全市场每日强弱排名",
  'df["rank_pct"] = df.groupby("dt")["ret"].rank(pct=True)',
  'df["long_top"] = (df["rank_pct"] >= 0.80).astype("int8")',
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();

  const isCross = frame >= CUE_CROSS;

  let visibleLines = 5;
  if (frame >= CUE_CROSS) visibleLines = 9;

  let activeLines: number[] = [];
  if (frame >= CUE_RANK) activeLines = [8, 9];
  else if (frame >= CUE_CROSS) activeLines = [7, 8];
  else if (frame >= CUE_SIGNAL) activeLines = [5];
  else if (frame >= CUE_TIME) activeLines = [1, 2, 3, 4];

  const accent = isCross ? COLORS.violet : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="02 / TIME & CROSS-SECTION"
      title={
        <>
          双维信号：<span style={{ color: COLORS.cyan }}>纵向时间趋势</span> +{" "}
          <span style={{ color: COLORS.violet }}>横向截面排名</span>
        </>
      }
      subtitle="groupby('ticker') 追自身均线 · groupby('dt') 比全市场每日强弱"
    >
      {/* Left Visual: Dual Dimension Cards */}
      <div style={{ flex: 0.96, display: "flex", flexDirection: "column", gap: 18, justifyContent: "center" }}>
        {/* Longitudinal Card */}
        <div
          style={{
            borderRadius: 20,
            padding: "20px 24px",
            background: !isCross ? "rgba(56,189,248,0.14)" : COLORS.card,
            border: `2px solid ${!isCross ? COLORS.cyan : "rgba(56,189,248,0.35)"}`,
            opacity: !isCross ? 1 : 0.55,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.cyan }}>
              ↕ 维度 1：按标的分组（纵向时间轴）
            </span>
            <span style={{ fontFamily: MONO_FAMILY, fontSize: 15, fontWeight: 900, color: COLORS.cyan, padding: "4px 10px", borderRadius: 8, background: "#060b14" }}>
              groupby("ticker")
            </span>
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 18, color: COLORS.text }}>
            同标的跨日期算 <span style={{ fontFamily: MONO_FAMILY, color: COLORS.amber }}>MA5</span> vs{" "}
            <span style={{ fontFamily: MONO_FAMILY, color: COLORS.emerald }}>EMA20</span> 均线金叉
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {[
              { k: "MA5 = 186.2", c: COLORS.amber },
              { k: ">", c: COLORS.text },
              { k: "EMA20 = 181.5", c: COLORS.cyan },
              { k: "→ signal = 1", c: COLORS.emerald },
            ].map((b, i) => (
              <div key={i} style={{ padding: "8px 12px", borderRadius: 10, background: "#060b14", fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: b.c }}>
                {b.k}
              </div>
            ))}
          </div>
        </div>

        {/* Cross-sectional Card */}
        <div
          style={{
            borderRadius: 20,
            padding: "20px 24px",
            background: isCross ? "rgba(129,140,248,0.16)" : COLORS.card,
            border: `2px solid ${isCross ? COLORS.violet : COLORS.cardBorder}`,
            opacity: isCross ? 1 : 0.45,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.violet }}>
              ↔ 维度 2：按日期分组（横向市场截面）
            </span>
            <span style={{ fontFamily: MONO_FAMILY, fontSize: 15, fontWeight: 900, color: COLORS.violet, padding: "4px 10px", borderRadius: 8, background: "#060b14" }}>
              groupby("dt")
            </span>
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 18, color: COLORS.text }}>
            同一天全市场比涨幅，<span style={{ fontFamily: MONO_FAMILY, color: COLORS.emerald }}>rank(pct=True)</span> 挑 Top 20% 做多
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {[
              { t: "NVDA +5.0%", pct: "1.00 ✓做多", hi: true },
              { t: "AAPL +3.0%", pct: "0.67", hi: false },
              { t: "GLD  -0.4%", pct: "0.33", hi: false },
            ].map((item) => (
              <div
                key={item.t}
                style={{
                  padding: "10px 10px",
                  borderRadius: 10,
                  background: item.hi ? "rgba(52,211,153,0.18)" : "#060b14",
                  border: `1.5px solid ${item.hi ? COLORS.emerald : "rgba(148,163,184,0.22)"}`,
                  fontFamily: MONO_FAMILY,
                  fontSize: 15,
                  fontWeight: 800,
                  textAlign: "center",
                }}
              >
                <div style={{ color: COLORS.text }}>{item.t}</div>
                <div style={{ color: item.hi ? COLORS.emerald : COLORS.muted, marginTop: 4 }}>{item.pct}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="02_dual_signals.py"
          badge={isCross ? "groupby('dt')" : "groupby('ticker')"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.58}
          output={
            isCross
              ? ["rank_pct >= 0.80 -> 每日精准锁定全市场最强 Top 20%"]
              : ["signal: int8 (1=金叉持仓, 0=空仓)"]
          }
        />
      </div>
    </SceneLayout>
  );
};
