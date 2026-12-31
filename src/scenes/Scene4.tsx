import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_TRAP = cueFrame(WORDS, "致命大坑", 120);
const CUE_LOOKAHEAD = cueFrame(WORDS, "未来函数", 220);
const CUE_SHIFT = cueFrame(WORDS, "铁律", 470);
const CUE_COST = cueFrame(WORDS, "交易成本", 680);

const CODE_LINES = [
  "# ❌ 大坑 1：未来函数（用收盘信号偷吃当天涨幅！）",
  'fake_ret = df["signal"] * df["ret"]',
  "# ✅ 铁律：昨日收盘出信号，次日才吃收益",
  'strat_ret = df["signal"].shift(1) * df["ret"]',
  "",
  "# ✅ 大坑 2：扣除换手手续费与滑点（双边千一）",
  'turnover = df["signal"].diff().abs().fillna(0)',
  "net_ret  = strat_ret - turnover * 0.001",
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();

  const isShift = frame >= CUE_SHIFT && frame < CUE_COST;
  const isCost = frame >= CUE_COST;

  let visibleLines = 2;
  if (frame >= CUE_SHIFT) visibleLines = 4;
  if (frame >= CUE_COST) visibleLines = 8;

  let activeLines: number[] = [];
  if (frame >= CUE_COST) activeLines = [6, 7, 8];
  else if (frame >= CUE_SHIFT) activeLines = [3, 4];
  else if (frame >= CUE_LOOKAHEAD) activeLines = [1, 2];
  else if (frame >= CUE_TRAP) activeLines = [1, 2];

  const accent = isCost ? COLORS.amber : isShift ? COLORS.emerald : COLORS.crimson;

  return (
    <SceneLayout
      accent={accent}
      badge="04 / LOOKAHEAD & COST"
      title={
        <>
          回测生死线：<span style={{ color: COLORS.crimson }}>严防未来函数</span> +{" "}
          <span style={{ color: COLORS.amber }}>扣除换手成本</span>
        </>
      }
      subtitle="signal.shift(1) 杜绝偷吃当天涨幅 · diff().abs() 精准核算双边费率"
    >
      {/* Left Visual */}
      <div style={{ flex: 0.96, display: "flex", flexDirection: "column", gap: 18, justifyContent: "center" }}>
        {/* Red Card: Look-ahead Bias */}
        <div
          style={{
            borderRadius: 20,
            padding: "20px 22px",
            background: !isShift && !isCost ? "rgba(244,63,94,0.14)" : "rgba(244,63,94,0.06)",
            border: `2px solid ${!isShift && !isCost ? COLORS.crimson : "rgba(244,63,94,0.32)"}`,
            opacity: isShift || isCost ? 0.55 : 1,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.crimson }}>
            ❌ 错误：signal * ret（偷吃当天涨幅）
          </div>
          <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.text, padding: "10px 14px", borderRadius: 10, background: "#060b14", border: "1px solid rgba(244,63,94,0.45)" }}>
            t 收盘出信号 → 吃 t 当天涨幅 → <span style={{ color: COLORS.crimson }}>虚假年化 80%！</span>
          </div>
        </div>

        {/* Green Card: shift(1) */}
        <div
          style={{
            borderRadius: 20,
            padding: "20px 22px",
            background: isShift ? "rgba(52,211,153,0.15)" : COLORS.card,
            border: `2px solid ${isShift ? COLORS.emerald : isCost ? "rgba(52,211,153,0.45)" : COLORS.cardBorder}`,
            opacity: isShift || isCost ? 1 : 0.45,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.emerald }}>
            ✅ 铁律：signal.shift(1) * ret
          </div>
          <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.text, padding: "10px 14px", borderRadius: 10, background: "#060b14", border: "1px solid rgba(52,211,153,0.45)" }}>
            t-1 收盘出信号 → 吃 t 次日收益 → <span style={{ color: COLORS.emerald }}>零未来函数</span>
          </div>
        </div>

        {/* Amber Card: Turnover Cost */}
        <div
          style={{
            borderRadius: 20,
            padding: "20px 22px",
            background: isCost ? "rgba(251,191,36,0.15)" : COLORS.card,
            border: `2px solid ${isCost ? COLORS.amber : COLORS.cardBorder}`,
            opacity: isCost ? 1 : 0.42,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.amber }}>
            💸 实盘必扣：换手率 × 双边费率
          </div>
          <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.text }}>
            turnover = signal.diff().abs() · 每换仓 1 次扣 0.1%
          </div>
        </div>
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="04_anti_lookahead.py"
          badge={isCost ? "Net of Fees" : isShift ? "shift(1) Safe" : "Look-ahead Bias!"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={19}
          lineHeight={1.6}
          output={
            isCost
              ? ["Gross: +42.0% -> Net (after 10bps fee): +36.4%  # 真实可落地"]
              : isShift
              ? ["OK! signal.shift(1) 严格阻断未来函数"]
              : ["⚠️ 纸上富贵：用收盘价偷看当天涨跌，实盘必然失效！"]
          }
        />
      </div>
    </SceneLayout>
  );
};
