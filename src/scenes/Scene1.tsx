import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "岭回归", 150);
const CUE_1 = cueFrame(WORDS, "L2 正则", 370);
const CUE_2 = cueFrame(WORDS, "低方差", 590);
const CUE_3 = cueFrame(WORDS, "强基线", 810);

const CARDS = [
  { title: "金融高噪痛点", formula: "SNR 极低易翻车", desc: "直接堆复杂模型往往是在拟合随机噪声" },
  { title: "L2 正则惩罚", formula: "min ‖y-Xβ‖² + α‖β‖²", desc: "压缩共线性因子权重，防系数剧烈震荡" },
  { title: "低方差优势", formula: "结构克制稳健", desc: "跨年份迁移能力强，不易被极端值带偏" },
  { title: "上线强基线", formula: "Benchmark 铁律", desc: "复杂模型样本外打不过 Ridge 一律淘汰" }
];

const CODE_LINES = [
  "from sklearn.pipeline import make_pipeline",
  "from sklearn.preprocessing import StandardScaler",
  "from sklearn.linear_model import Ridge",
  "# 标准化 + L2 正则岭回归，仅在训练集 fit 防泄露",
  "ridge = make_pipeline(",
  "    StandardScaler(),",
  "    Ridge(alpha=100.0)   # 大 alpha 强力压住金融噪声",
  ")",
  "ridge.fit(X_train, y_train)",
  "pred_ridge = ridge.predict(X_test)"
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(10, 4 + activeIdx * 3);
  const accent = COLORS.cyan;
  return (
    <SceneLayout
      accent={accent}
      badge="01 / LINEAR BASELINE"
      title={<>线性强基线：<span style={{ color: COLORS.amber }}>Ridge 岭回归</span>{" "}<span style={{ color: COLORS.emerald }}>压住高噪声</span></>}
      subtitle="L2 正则化 · 低方差 · 量化建模第一块试金石"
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
          title="01_ridge_baseline.py"
          badge="sklearn"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Ridge OOS RankIC = 0.0312 | ICIR = 0.42  # 稳健强基线"]}
        />
      </div>
    </SceneLayout>
  );
};
