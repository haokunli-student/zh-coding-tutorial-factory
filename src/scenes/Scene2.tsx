import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "滚动验证", 150);
const CUE_1 = cueFrame(WORDS, "只看过去", 370);
const CUE_2 = cueFrame(WORDS, "扩展窗口", 590);
const CUE_3 = cueFrame(WORDS, "真实约束", 810);

const CARDS = [
  { title: "Walk-Forward CV", formula: "沿时间轴向前推进", desc: "每折严格遵守 Train_end < Test_start" },
  { title: "因果铁律", formula: "只看过去预测未来", desc: "所有特征缩放与选模都在训练集内完成" },
  { title: "扩展 vs 滑动窗口", formula: "Expanding / Rolling", desc: "扩展积累全历史；滑动聚焦近期市场风格" },
  { title: "真实世界约束", formula: "多折样本外拼接", desc: "检验策略跨越不同年份与牛熊周期的表现" }
];

const CODE_LINES = [
  "def walk_forward_splits(dates, min_train=104, test_len=26):",
  "    \"\"\"Expanding-window walk-forward on sorted unique dates.\"\"\"",
  "    n = len(dates)",
  "    t = min_train",
  "    while t + test_len <= n:",
  "        tr_dates = dates[:t]               # 仅用过去历史",
  "        te_dates = dates[t : t + test_len] # 预测未来窗口",
  "        yield tr_dates, te_dates",
  "        t += test_len                      # 按测试步长前推"
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(9, 4 + activeIdx * 3);
  const accent = COLORS.violet;
  return (
    <SceneLayout
      accent={accent}
      badge="02 / WALK-FORWARD"
      title={<>滚动验证：<span style={{ color: COLORS.amber }}>过去训练</span>{" "}<span style={{ color: COLORS.emerald }}>未来测试</span></>}
      subtitle="Walk-Forward CV · 扩展窗口 vs 滑动窗口"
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
          title="02_walk_forward.py"
          badge="python"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Fold 1: [0..103] -> [104..129] | Fold 2: [0..129] -> [130..155]"]}
        />
      </div>
    </SceneLayout>
  );
};
