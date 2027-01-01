import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "随机 K 折", 150);
const CUE_1 = cueFrame(WORDS, "时间顺序", 370);
const CUE_2 = cueFrame(WORDS, "自相关", 590);
const CUE_3 = cueFrame(WORDS, "回测虚高", 810);

const CARDS = [
  { title: "默认随机 K-Fold", formula: "KFold(shuffle=True)", desc: "假设样本独立同分布，随机打散切分" },
  { title: "严格时间顺序", formula: "t-1 → t → t+1", desc: "实盘只能站在今天，绝无可能预知明天" },
  { title: "强烈自相关", formula: "相邻日期高度黏连", desc: "打乱后训练集混入测试点前后相邻日" },
  { title: "回测虚高陷阱", formula: "样本外假繁荣", desc: "模型靠时间穿越作弊，一上实盘就失效" }
];

const CODE_LINES = [
  "from sklearn.model_selection import KFold",
  "# 反面教材：对金融时序直接随机打乱切分",
  "kf = KFold(n_splits=5, shuffle=True, random_state=42)",
  "for tr_idx, te_idx in kf.split(df):",
  "    tr_max = df.iloc[tr_idx]['date'].max()",
  "    te_min = df.iloc[te_idx]['date'].min()",
  "    print(f'Train max={tr_max} > Test min={te_min} !!')",
  "    break",
  "# 训练集覆盖了测试集之后的日期 -> 严重未来信息泄露"
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(9, 4 + activeIdx * 3);
  const accent = COLORS.cyan;
  return (
    <SceneLayout
      accent={accent}
      badge="01 / LEAKAGE TRAP"
      title={<>随机 K-Fold：<span style={{ color: COLORS.amber }}>偷看明天行情</span>{" "}<span style={{ color: COLORS.emerald }}>回测必虚高</span></>}
      subtitle="时间顺序与自相关 · 为什么绝对不能 shuffle=True"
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
          title="01_kfold_leak.py"
          badge="sklearn"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Train max=2025-12-26 > Test min=2021-01-08 !!  # 时间穿越"]}
        />
      </div>
    </SceneLayout>
  );
};
