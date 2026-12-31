import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_EQUITY = cueFrame(WORDS, "累计净值", 280);
const CUE_PEAK = cueFrame(WORDS, "历史最高", 460);
const CUE_MAXDD = cueFrame(WORDS, "最大回撤", 660);
const CUE_SHARPE = cueFrame(WORDS, "夏普比率", 800);

const CODE_LINES = [
  "# 1. 昨日信号 × 今日收益 → 累计净值曲线",
  'strat_ret = df["signal"].shift(1) * df["ret"]',
  "equity    = (1 + strat_ret.fillna(0)).cumprod()",
  "",
  "# 2. 扩展窗口追踪历史峰值 → 锁定最大回撤",
  "peak   = equity.expanding().max()",
  "dd     = equity / peak - 1",
  "max_dd = dd.min()",
  "",
  "# 3. 年化夏普比率（Pandas std 默认 ddof=1）",
  "sharpe = strat_ret.mean() / strat_ret.std() * np.sqrt(252)",
];

const METRICS = [
  {
    label: "累计净值 · cumprod()",
    value: "1.42×",
    sub: "+42.0% 区间总收益",
    cue: CUE_EQUITY,
    color: COLORS.emerald,
  },
  {
    label: "历史峰值 · expanding().max()",
    value: "1.50×",
    sub: "动态追踪历史最高点",
    cue: CUE_PEAK,
    color: COLORS.cyan,
  },
  {
    label: "最大回撤 · dd.min()",
    value: "-11.4%",
    sub: "equity / peak - 1 极小值",
    cue: CUE_MAXDD,
    color: COLORS.crimson,
  },
  {
    label: "年化夏普 · Sharpe",
    value: "1.86",
    sub: "mean / std(ddof=1) × √252",
    cue: CUE_SHARPE,
    color: COLORS.amber,
  },
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();

  let visibleLines = 3;
  if (frame >= CUE_PEAK) visibleLines = 8;
  if (frame >= CUE_SHARPE) visibleLines = 11;

  let activeLines: number[] = [];
  if (frame >= CUE_SHARPE) activeLines = [10, 11];
  else if (frame >= CUE_MAXDD) activeLines = [7, 8];
  else if (frame >= CUE_PEAK) activeLines = [5, 6];
  else if (frame >= CUE_EQUITY) activeLines = [1, 2, 3];

  const accent =
    frame >= CUE_SHARPE
      ? COLORS.amber
      : frame >= CUE_MAXDD
      ? COLORS.crimson
      : frame >= CUE_PEAK
      ? COLORS.cyan
      : COLORS.emerald;

  return (
    <SceneLayout
      accent={accent}
      badge="03 / PERFORMANCE METRICS"
      title={
        <>
          绩效三件套：<span style={{ color: COLORS.emerald }}>累计净值</span> ·{" "}
          <span style={{ color: COLORS.crimson }}>最大回撤</span> ·{" "}
          <span style={{ color: COLORS.amber }}>夏普比率</span>
        </>
      }
      subtitle="5 行向量化 Pandas 代码，直接跑出专业级策略回测体检报告"
    >
      {/* Left Visual: 2x2 KPI Dashboard */}
      <div
        style={{
          flex: 0.96,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 18,
        }}
      >
        {METRICS.map((m, idx) => {
          const active = frame >= m.cue;
          const nextCue = idx < METRICS.length - 1 ? METRICS[idx + 1].cue : 9999;
          const isCurrent = active && frame < nextCue;

          return (
            <div
              key={m.label}
              style={{
                borderRadius: 22,
                padding: "22px 24px",
                background: isCurrent ? `${m.color}1c` : COLORS.card,
                border: `2px solid ${isCurrent ? m.color : active ? `${m.color}66` : COLORS.cardBorder}`,
                opacity: active ? 1 : 0.4,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: isCurrent ? `0 16px 40px ${m.color}25` : "0 12px 30px rgba(0,0,0,0.4)",
              }}
            >
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: m.color }}>
                {m.label}
              </div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 52, fontWeight: 900, color: COLORS.text, letterSpacing: -1 }}>
                {m.value}
              </div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 700, color: COLORS.muted }}>
                {m.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="03_backtest_metrics.py"
          badge={
            frame >= CUE_SHARPE
              ? "Sharpe = 1.86"
              : frame >= CUE_MAXDD
              ? "MaxDD = -11.4%"
              : "cumprod()"
          }
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={
            frame >= CUE_SHARPE
              ? ["Equity: 1.42x | MaxDD: -11.4% | Sharpe: 1.86 (ddof=1)"]
              : frame >= CUE_MAXDD
              ? ["max_dd = -0.1140  (-11.4%)"]
              : ["equity.iloc[-1] = 1.4205"]
          }
        />
      </div>
    </SceneLayout>
  );
};
