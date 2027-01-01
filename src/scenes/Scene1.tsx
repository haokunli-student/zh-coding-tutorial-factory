import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_0 = cueFrame(WORDS, "时间序列", 150);
const CUE_1 = cueFrame(WORDS, "横截面", 370);
const CUE_2 = cueFrame(WORDS, "做多头部", 590);
const CUE_3 = cueFrame(WORDS, "市场中性", 810);

const CARDS = [
  { title: "时间序列预测", formula: "ŷ(t+1) = f(x_t)", desc: "猜单资产明天涨跌，宏观噪声极大" },
  { title: "横截面预测", formula: "rank_i(t) across N", desc: "同一期比谁跑赢谁，剥离大盘方向" },
  { title: "多空组合", formula: "Long Top / Short Bot", desc: "做多头部高分组，做空尾部低分组" },
  { title: "市场中性", formula: "β ≈ 0, 聚焦 α", desc: "对冲系统性波动，赚相对强弱收益" }
];

const CODE_LINES = [
  "import pandas as pd",
  "# 同一期(date)内对全部资产的预测打分做横截面排名",
  "df['pct_rank'] = df.groupby('date')['score'].rank(pct=True)",
  "# 头部 20% 做多，尾部 20% 做空",
  "df['side'] = 0",
  "df.loc[df['pct_rank'] >= 0.8, 'side'] =  1   # Long Top",
  "df.loc[df['pct_rank'] <= 0.2, 'side'] = -1   # Short Bot",
  "ls_ret = (df['side'] * df['fwd_ret']).groupby(df['date']).mean()",
  "print('Mean L/S weekly ret:', round(ls_ret.mean(), 4))"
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
      badge="01 / CROSS-SECTION"
      title={<>横截面预测：<span style={{ color: COLORS.amber }}>不猜大盘</span>{" "}<span style={{ color: COLORS.emerald }}>只排先后</span></>}
      subtitle="时间序列 vs 横截面 · 做多头部 / 做空尾部"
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
          title="01_cross_section.py"
          badge="pandas"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Mean L/S weekly ret: 0.0042  # 剥离大盘β，赚相对强弱"]}
        />
      </div>
    </SceneLayout>
  );
};
