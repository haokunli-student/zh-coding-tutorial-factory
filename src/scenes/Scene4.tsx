import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "衰减曲线", 150);
const CUE_1 = cueFrame(WORDS, "保质期", 370);
const CUE_2 = cueFrame(WORDS, "调仓频率", 590);
const CUE_3 = cueFrame(WORDS, "换手", 810);

const CARDS = [
  { title: "IC 衰减定义", formula: "IC(h), h = 1w..8w", desc: "同一份预测对齐未来 h 周收益的 RankIC" },
  { title: "快衰减信号", formula: "1w 高 · 2w 归零", desc: "保质期极短，必须高频调仓才能吃到" },
  { title: "慢衰减信号", formula: "4w–8w 仍保持正 IC", desc: "预测红利持久，可降频持有省交易费" },
  { title: "调仓决策", formula: "匹配半衰期与成本", desc: "低频换手就能保住绝大部分净收益" }
];

const CODE_LINES = [
  "import pandas as pd",
  "decay = {}",
  "for h in [1, 2, 4, 8]:   # 未来 1w / 2w / 4w / 8w",
  "    fwd = df.groupby('asset')['close'].pct_change(h).shift(-h)",
  "    ic_h = df.assign(fwd=fwd).groupby('date').apply(",
  "        lambda g: g['score'].corr(g['fwd'], method='spearman')",
  "    )",
  "    decay[f'{h}w'] = round(float(ic_h.mean()), 4)",
  "print('IC Decay:', decay)"
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(9, 4 + activeIdx * 3);
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / IC DECAY"
      title={<>信号保质期：<span style={{ color: COLORS.amber }}>1w 到 8w</span>{" "}<span style={{ color: COLORS.emerald }}>IC 衰减曲线</span></>}
      subtitle="对齐多期未来收益 · 决定最优调仓频率"
    >
      <div style={{ flex: 0.96, borderRadius: 22, background: COLORS.card, border: `1.5px solid ${COLORS.cardBorder}`, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 18px 48px rgba(0,0,0,0.45)" }}>
        {CARDS.map((card, idx) => {
          const on = frame >= cueArr[idx];
          const cur = idx === activeIdx;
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
          title="04_ic_decay.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["IC Decay: {'1w': 0.0412, '2w': 0.0365, '4w': 0.0281, '8w': 0.0140}"]}
        />
      </div>
    </SceneLayout>
  );
};
