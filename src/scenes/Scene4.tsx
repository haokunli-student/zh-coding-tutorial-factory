import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "风格崩盘", 150);
const CUE_1 = cueFrame(WORDS, "最大回撤", 370);
const CUE_2 = cueFrame(WORDS, "滚动窗口", 590);
const CUE_3 = cueFrame(WORDS, "大幅收敛", 810);

const CARDS = [
  { title: "躲开风格崩盘", formula: "切断系统性尾险", desc: "小盘/动量踩踏发生时，中性组合稳步抗震" },
  { title: "降波动压回撤", formula: "Vol ↓ · MDD ↓", desc: "牺牲部分风格红利，换取更平稳的净值曲线" },
  { title: "历史估计误差", formula: "仅能用过去滚动窗估 B̂", desc: "未来真实联动结构会漂移，B̂ ≠ B_real" },
  { title: "样本外大幅收敛", formula: "|B_realᵀ w| ≈ 0.08 << 0.62", desc: "样本外暴露无法绝对为 0，但能大幅压低收敛" }
];

const CARD_LINES: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];

const CODE_LINES = [
  "import numpy as np",
  "# 1) 对比原始组合与中性化组合的波动率与风格崩盘回撤",
  "vol_raw, mdd_raw = perf_risk(ret_raw)",
  "vol_n,   mdd_n   = perf_risk(ret_neut)",
  "print(f'Vol {vol_raw:.1%}->{vol_n:.1%} | MDD {mdd_raw:.1%}->{mdd_n:.1%}')",
  "# 2) 历史滚动窗估计 B_hat，检验样本外真实暴露 B_real",
  "w_n = neutralize_weights(w_raw, B_hat_hist)",
  "e_raw, e_oos = np.linalg.norm(B_real.T @ w_raw), np.linalg.norm(B_real.T @ w_n)",
  "print(f'OOS |B^T w|: {e_raw:.2f} -> {e_oos:.2f} (非零但大幅收敛)')"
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
      badge="04 / OOS TRADEOFF"
      title={<>{"收益与代价："}<span style={{ color: COLORS.amber }}>{"压低回撤"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"与样本外残余暴露"}</span></>}
      subtitle="历史滚动窗估计 B̂ · 样本外非绝对零但大幅收敛"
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
          title="04_oos_tradeoff.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Vol 18.4%->9.2% | MDD -26.5%->-10.1% | OOS |B^T w|: 0.62->0.08"]}
        />
      </div>
    </SceneLayout>
  );
};
