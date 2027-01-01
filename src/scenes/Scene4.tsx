import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "换手成本前沿", 150);
const CUE_1 = cueFrame(WORDS, "预测灵敏度", 370);
const CUE_2 = cueFrame(WORDS, "滞后", 590);
const CUE_3 = cueFrame(WORDS, "平衡点", 810);

const CARDS = [
  { title: "窗口过短 (EMA-1)", formula: "灵敏但换手爆表", desc: "捕捉快信号能力强，但高费率下摩擦致命" },
  { title: "窗口过长 (EMA-8)", formula: "换手极低但信号滞后", desc: "反应太慢错过反转，毛收益与 IC 同步衰减" },
  { title: "换手-成本前沿", formula: "Span ∈ {1, 2, 4, 6, 8}", desc: "横轴画换手率，纵轴画不同 bps 下的净夏普" },
  { title: "最优平衡点", formula: "净夏普高 + 回撤稳", desc: "结合实盘费率档位锁定前沿拐点处的平滑窗口" }
];

const CARD_LINES: number[][] = [[1, 2], [3, 4], [5, 6], [7, 8]];

const CODE_LINES = [
  "for span in [1, 2, 4, 6, 8]:   # 扫描 EMA-1 到 EMA-8",
  "    sig = raw_score.ewm(span=span, adjust=False).mean()",
  "    w   = build_ls_weights(sig)",
  "    to  = 0.5 * w.diff().abs().sum(axis=1).mean()",
  "    sr10 = net_sharpe(w, fwd_ret, bps=10)",
  "    sr20 = net_sharpe(w, fwd_ret, bps=20)",
  "    mdd  = max_drawdown(w, fwd_ret, bps=20)",
  "    print(f'EMA-{span} | TO={to:.2f} | SR10={sr10:.2f} SR20={sr20:.2f} MDD={mdd:.1%}')"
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
  const activeLines = CARD_LINES[activeIdx] || [8];
  // Reveal code monotonically up to the furthest triggered card's block
  const maxShownLine = cueArr.reduce((mx, c, idx) => {
    if (frame >= c || idx === activeIdx) {
      const seg = CARD_LINES[idx] || [];
      const end = seg.length > 0 ? seg[seg.length - 1] : 0;
      return Math.max(mx, end);
    }
    return mx;
  }, activeLines[activeLines.length - 1] || 8);
  const visibleLines = Math.min(8, Math.max(1, maxShownLine));
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / COST FRONTIER"
      title={<>{"换手-成本前沿："}<span style={{ color: COLORS.amber }}>{"EMA-1 到 EMA-8"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"寻找最优平衡"}</span></>}
      subtitle="灵敏度 vs 滞后性 · 按目标费率网格寻优"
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
          title="04_cost_frontier.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["EMA-4 | TO=0.24 | SR10=1.08 SR20=0.78 MDD=-9.4%  # 前沿最优点"]}
        />
      </div>
    </SceneLayout>
  );
};
