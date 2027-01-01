import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "协方差矩阵", 150);
const CUE_1 = cueFrame(WORDS, "特征分解", 370);
const CUE_2 = cueFrame(WORDS, "主成分方向", 590);
const CUE_3 = cueFrame(WORDS, "方差解释率", 810);

const CARDS = [
  { title: "协方差", formula: "np.cov(x, rowvar=False)", desc: "对角方差、非对角协方差" },
  { title: "特征分解", formula: "w, V = np.linalg.eigh(C)", desc: "对称矩阵专用求解" },
  { title: "主成分方向", formula: "V 的列向量", desc: "数据伸展最长的方向" },
  { title: "解释率", formula: "w / w.sum() ≈ [0.839, 0.161]", desc: "第一主成分占 83.9%" }
];

const CODE_LINES = [
  "import numpy as np",
  "rng = np.random.default_rng(1)",
  "z = rng.normal(size=(500, 2))",
  "x = z @ [[2, 0.8], [0, 1]]  # 造相关",
  "C = np.cov(x, rowvar=False)  # 协方差",
  "w, V = np.linalg.eigh(C)  # 特征分解",
  "order = np.argsort(w)[::-1]  # 降序",
  "w, V = w[order], V[:, order]",
  "print(np.round(w, 3))  # 主成分方差",
  "print(np.round(w / w.sum(), 3))  # 解释率",
  "print(np.round(V, 3))  # 主成分方向"
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(11, 4 + activeIdx * 3);
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / EIGEN LAB"
      title={<>{"特征分解实操："}<span style={{ color: COLORS.amber }}>{"协方差找方向"}</span>{" "}<span style={{ color: COLORS.emerald }}>{"特征值定方差"}</span></>}
      subtitle="np.cov · np.linalg.eigh · 主成分与解释率"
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
          title="04_cov_eigh.py"
          badge="numpy linalg"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["特征值 [4.431 0.851] 解释率 [0.839 0.161]"]}
        />
      </div>
    </SceneLayout>
  );
};
