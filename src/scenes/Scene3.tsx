import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "指数移动平均", 150);
const CUE_1 = cueFrame(WORDS, "历史旧信号", 370);
const CUE_2 = cueFrame(WORDS, "严格因果", 590);
const CUE_3 = cueFrame(WORDS, "无效调仓", 810);

const CARDS = [
  { title: "EMA 递推公式", formula: "s_t = α·x_t + (1-α)·s_{t-1}", desc: "α = 2/(span+1)，本周新预测与旧信号融合" },
  { title: "严格因果约束", formula: "ewm(adjust=False)", desc: "只用过去与当期值，绝不居中平滑偷看未来" },
  { title: "抗抖动机制", formula: "单次噪声无法翻仓", desc: "信号必须连续多期一致，才推动权重转向" },
  { title: "降换手立竿见影", formula: "换手率腰斩以上", desc: "大幅削减无效调仓，同时保留核心趋势信号" }
];

const CARD_LINES: number[][] = [[2, 3, 4], [5, 6, 7], [7, 8, 9], [5, 6, 7, 8, 9]];

const CODE_LINES = [
  "import pandas as pd",
  "# 按资产时间排序，做严格因果的指数移动平均 (EMA)",
  "df = df.sort_values(['asset', 'date'])",
  "span = 4   # 4周半衰平滑，α = 2 / (4 + 1) = 0.4",
  "df['smooth_score'] = (",
  "    df.groupby('asset')['ens_score']",
  "      .transform(lambda s: s.ewm(span=span, adjust=False).mean())",
  ")",
  "# 严禁使用 rolling(center=True) —— 居中平滑会泄露未来！"
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  // Pick the most recently triggered cue by timestamp (safe even if cues are non-monotonic)
  let activeIdx = 0;
  let bestCue = -1;
  cueArr.forEach((c, idx) => {
    if (frame >= c && c >= bestCue) {
      bestCue = c;
      activeIdx = idx;
    }
  });
  const activeLines = CARD_LINES[activeIdx] || [9];
  // Reveal code monotonically up to the furthest triggered card's block
  const maxShownLine = cueArr.reduce((mx, c, idx) => {
    if (frame >= c || idx === activeIdx) {
      const seg = CARD_LINES[idx] || [];
      const end = seg.length > 0 ? seg[seg.length - 1] : 0;
      return Math.max(mx, end);
    }
    return mx;
  }, activeLines[activeLines.length - 1] || 9);
  const visibleLines = Math.min(9, Math.max(1, maxShownLine));
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / CAUSAL EMA"
      title={<>{"因果信号平滑："}<span style={{ color: COLORS.amber }}>{"指数移动平均"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"锁死未来信息"}</span></>}
      subtitle="s_t = α·score_t + (1-α)·s_{t-1} · 只用过去与当期"
    >
      <div style={{ flex: 0.96, borderRadius: 22, background: COLORS.card, border: `1.5px solid ${COLORS.cardBorder}`, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 18px 48px rgba(0,0,0,0.45)" }}>
        {CARDS.map((card, idx) => {
          const cur = idx === activeIdx;
          const on = cur || frame >= cueArr[idx];
          return (
            <div key={card.title} style={{ flex: 1, borderRadius: 16, padding: "14px 20px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 5, background: cur ? `${accent}1f` : "rgba(30,41,59,0.6)", border: `1.5px solid ${cur ? accent : "rgba(148,163,184,0.18)"}`, opacity: on ? 1 : 0.42 }}>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 19, fontWeight: 900, color: cur ? accent : COLORS.muted }}>{card.title}</div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.text }}>{card.formula}</div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 700, color: COLORS.muted }}>{card.desc}</div>
            </div>
          );
        })}
      </div>
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="03_causal_ema.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["EMA-4: Turnover 0.66 -> 0.24 (-64%) | 20bps Sharpe: -0.81 -> +0.78"]}
        />
      </div>
    </SceneLayout>
  );
};
