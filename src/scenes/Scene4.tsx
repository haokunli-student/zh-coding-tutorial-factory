import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "特征向量", 150);
const CUE_1 = cueFrame(WORDS, "特征值", 370);
const CUE_2 = cueFrame(WORDS, "特征分解", 590);
const CUE_3 = cueFrame(WORDS, "奇异值分解", 810);

const CARDS = [
  { title: "特征向量", formula: "Av = λv", desc: "方向不变" },
  { title: "特征值 λ", formula: "拉伸倍数", desc: "负值表示翻向" },
  { title: "特征分解", formula: "A = QΛQᵀ", desc: "对称矩阵找主轴" },
  { title: "SVD", formula: "A = UΣVᵀ", desc: "降维与主成分" }
];

const CODE_LINES = [
  "import numpy as np",
  "A = np.array([[2., 1.], [1., 2.]])",
  "vals, vecs = np.linalg.eig(A)  # 特征分解",
  "print(vals)  # 特征值 [3. 1.]",
  "print(vecs[:, 0])  # 主特征向量",
  "U, s, Vt = np.linalg.svd(A)  # SVD",
  "print(s)  # 奇异值",
  "print(U @ np.diag(s) @ Vt)  # 还原 A"
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(8, 4 + activeIdx * 3);
  const accent = COLORS.amber;
  return (
    <SceneLayout
      accent={accent}
      badge="04 / EIGEN & SVD"
      title={<>"特征分解："<span style={{ color: COLORS.amber }}>"方向不变"</span>{" "}<span style={{ color: COLORS.emerald }}>"只被拉伸"</span></>}
      subtitle="Av=λv · 特征分解 · SVD 降维"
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
          title="04_eigen_svd.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["特征值 [3. 1.]，奇异值 [3. 1.]"]}
        />
      </div>
    </SceneLayout>
  );
};
