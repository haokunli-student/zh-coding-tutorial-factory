import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_0 = cueFrame(WORDS, "梯度提升树", 150);
const CUE_1 = cueFrame(WORDS, "非线性", 370);
const CUE_2 = cueFrame(WORDS, "特征交互", 590);
const CUE_3 = cueFrame(WORDS, "过拟合", 810);

const CARDS = [
  { title: "非线性门槛", formula: "分段阶梯拟合", desc: "捕捉极端估值、波动率区间等非单调效应" },
  { title: "高阶特征交互", formula: "Vol × Momentum", desc: "自动发现不同市场状态下的因子条件失效" },
  { title: "高噪过拟合风险", formula: "树深过大会背噪声", desc: "样本内完美无瑕，样本外 IC 断崖下跌" },
  { title: "防过拟合三板斧", formula: "浅树 + 强正则 + 早停", desc: "max_depth=3~4、大 min_child、低学习率" }
];

const CODE_LINES = [
  "import lightgbm as lgb, xgboost as xgb",
  "lgbm = lgb.LGBMRegressor(",
  "    n_estimators=300, learning_rate=0.03,",
  "    max_depth=3, num_leaves=7, min_child_samples=80,",
  "    subsample=0.8, colsample_bytree=0.7, reg_lambda=10.0,",
  ")",
  "xgbm = xgb.XGBRegressor(",
  "    n_estimators=300, learning_rate=0.03, max_depth=3,",
  "    min_child_weight=50, subsample=0.8, reg_lambda=10.0,",
  ")",
  "pred_lgb = lgbm.fit(X_tr, y_tr).predict(X_te)"
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(11, 4 + activeIdx * 3);
  const accent = COLORS.violet;
  return (
    <SceneLayout
      accent={accent}
      badge="02 / GBDT MODELS"
      title={<>梯度提升树：<span style={{ color: COLORS.amber }}>捕捉非线性</span>{" "}<span style={{ color: COLORS.emerald }}>与特征交互</span></>}
      subtitle="LightGBM / XGBoost · 表达力强但须严控过拟合"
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
          title="02_gbdt_models.py"
          badge="lgbm / xgb"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["LGBM IC=0.0345 (ICIR 0.38) | XGB IC=0.0338 (ICIR 0.39)"]}
        />
      </div>
    </SceneLayout>
  );
};
