import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "先验概率", 150);
const CUE_1 = cueFrame(WORDS, "似然", 370);
const CUE_2 = cueFrame(WORDS, "假阳性率", 590);
const CUE_3 = cueFrame(WORDS, "后验概率", 810);

const CARDS = [
  { title: "先验", formula: "P(患病)=1%", desc: "检测前的判断" },
  { title: "似然", formula: "真阳性 99% / 假阳性 5%", desc: "证据在两种假设下的概率" },
  { title: "一次阳性", formula: "后验 ≈ 16.7%", desc: "健康人基数太大" },
  { title: "两次阳性", formula: "后验 ≈ 79.8%", desc: "后验变新先验再更新" }
];

const CODE_LINES = [
  "prior = 0.01  # 先验：发病率 1%",
  "sens = 0.99   # 似然：真阳性率",
  "fpr = 0.05    # 假阳性率 5%",
  "num = sens * prior  # 患病且阳性",
  "den = num + fpr * (1 - prior)",
  "post = num / den  # 后验概率",
  "print(f\"一次阳性后 {post:.1%}\")  # 16.7%",
  "prior = post  # 后验变新先验",
  "post2 = sens*prior/(sens*prior+fpr*(1-prior))",
  "print(f\"两次阳性后 {post2:.1%}\")  # 79.8%"
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(10, 4 + activeIdx * 3);
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / BAYES LAB"
      title={<>{"贝叶斯实验："}<span style={{ color: COLORS.amber }}>{"阳性不等于患病"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"后验算给你看"}</span></>}
      subtitle="先验 → 似然 → 后验 · 疾病检测数值实验"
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
          title="03_bayes.py"
          badge="pure python"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["一次阳性后 16.7% | 两次阳性后 79.8%"]}
        />
      </div>
    </SceneLayout>
  );
};
