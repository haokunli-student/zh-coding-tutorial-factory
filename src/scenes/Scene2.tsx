import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "线性变换", 150);
const CUE_1 = cueFrame(WORDS, "秩", 370);
const CUE_2 = cueFrame(WORDS, "满秩", 590);
const CUE_3 = cueFrame(WORDS, "唯一解", 810);

const CARDS = [
  { title: "线性变换", formula: "x → Ax", desc: "旋转拉伸压缩" },
  { title: "秩", formula: "rank(A)", desc: "保留的独立方向" },
  { title: "满秩可逆", formula: "det(A) ≠ 0", desc: "变换可完整撤销" },
  { title: "Ax=b", formula: "满秩 → 唯一解", desc: "秩不足无解或多解" }
];

const CODE_LINES = [
  "import numpy as np",
  "A = np.array([[2., 1.], [1., 3.]])",
  "b = np.array([5., 5.])  # 右端项",
  "print(np.linalg.matrix_rank(A))  # 秩",
  "print(np.linalg.det(A))  # 行列式非零",
  "x = np.linalg.solve(A, b)  # 解 Ax=b",
  "print(x)  # 唯一解 [2. 1.]",
  "print(A @ x)  # 验证等于 b"
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(8, 4 + activeIdx * 3);
  const accent = COLORS.violet;
  return (
    <SceneLayout
      accent={accent}
      badge="02 / MATRIX & RANK"
      title={<>"矩阵即变换："<span style={{ color: COLORS.amber }}>"秩看信息"</span>{" "}<span style={{ color: COLORS.emerald }}>"满秩才可逆"</span></>}
      subtitle="线性变换 · 秩 · Ax=b 唯一解"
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
          title="02_matrix_rank.py"
          badge="numpy"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["秩 2，行列式 5.0，唯一解 [2. 1.]"]}
        />
      </div>
    </SceneLayout>
  );
};
