import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "缓冲带", 150);
const CUE_1 = cueFrame(WORDS, "阈值", 370);
const CUE_2 = cueFrame(WORDS, "杠杆平滑", 590);
const CUE_3 = cueFrame(WORDS, "净夏普", 810);

const CARDS = [
  { title: "调仓缓冲带", formula: "No-Trade Band", desc: "给杠杆变动设立死区，小幅抖动一律按兵不动" },
  { title: "触发死区阈值", formula: "|L_t - L_cur| / L_cur > δ", desc: "例 δ=10%：相对变动突破阈值才真正触发调仓" },
  { title: "因果杠杆平滑", formula: "ewm(span=k, adjust=False)", desc: "先平滑杠杆或叠加换手惩罚，滤除单日毛刺" },
  { title: "回撤与净夏普双赢", formula: "换手降 70%+ · 净值稳", desc: "在 20 bps 真实费率下同时保住风控与收益" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7, 8], [9]];

const CODE_LINES = [
  "import numpy as np",
  "# 1) 对因果杠杆先做 EMA 平滑，抑制单日波动噪声",
  "lev_ema = lev_causal.ewm(span=10, adjust=False).mean()",
  "# 2) 调仓缓冲带 (No-Trade Band)：变动超阈值 delta 才调杠杆",
  "lev_exec, delta = [float(lev_ema.iloc[0])], 0.10",
  "for target in lev_ema.iloc[1:]:",
  "    cur = lev_exec[-1]",
  "    lev_exec.append(target if abs(target - cur) / cur > delta else cur)",
  "print(f'Band+EMA: AnnTO -72% | 20bps SR={sr_band:.2f} | MDD={mdd_band:.1%}')"
];

export const Scene4: React.FC = () => {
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
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / BAND & SMOOTHING"
      title={<>{"实战解法："}<span style={{ color: COLORS.amber }}>{"调仓缓冲带"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"与杠杆平滑"}</span></>}
      subtitle="No-Trade Band (|ΔL| > δ) + 因果 EMA 杠杆平滑"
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
          title="04_band_smoothing.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Band+EMA: AnnTO -72% | 20bps SR=1.12 | MDD=-9.6%  # 双赢落地"]}
        />
      </div>
    </SceneLayout>
  );
};
