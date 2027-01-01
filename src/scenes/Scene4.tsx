import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "条件概率", 150);
const CUE_1 = cueFrame(WORDS, "全概率公式", 370);
const CUE_2 = cueFrame(WORDS, "贝叶斯定理", 590);
const CUE_3 = cueFrame(WORDS, "重期望公式", 810);

const CARDS = [
  { title: "条件概率", formula: "P(A|B)=P(A∩B)/P(B)", desc: "在 B 已发生的世界里算 A" },
  { title: "全概率公式", formula: "P(A)=ΣP(A|Bi)P(Bi)", desc: "按互斥完备情形加权求和" },
  { title: "贝叶斯定理", formula: "后验 ∝ 似然 × 先验", desc: "由证据反推原因的信念更新" },
  { title: "重期望公式", formula: "E[E[X|Y]]=E[X]", desc: "条件期望再取期望回到总期望" }
];

const CODE_LINES = [
  "# 检测阳性后真患病的概率",
  "prior = 0.01  # 先验：患病率",
  "sens = 0.99  # 似然：阳性检出率",
  "fpr = 0.05  # 健康者误报率",
  "evidence = sens*prior + fpr*(1-prior)",
  "post = sens * prior / evidence  # 后验",
  "print(f\"evidence={evidence:.4f}\")",
  "print(f\"posterior={post:.3f}\")",
  "# 全概率算证据，贝叶斯反推"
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
      badge="04 / BAYES"
      title={<>"条件概率与贝叶斯："<span style={{ color: COLORS.amber }}>"全概率拆情形"</span>{" "}<span style={{ color: COLORS.emerald }}>"贝叶斯反推原因"</span></>}
      subtitle="P(A|B) · 全概率公式 · 先验/似然/后验"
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
          title="04_bayes_test.py"
          badge="python"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["evidence=0.0594，posterior=0.167  # 阳性≠患病"]}
        />
      </div>
    </SceneLayout>
  );
};
