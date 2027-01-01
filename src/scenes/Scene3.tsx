import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_0 = cueFrame(WORDS, "多周持有期", 150);
const CUE_1 = cueFrame(WORDS, "跨边界重叠", 370);
const CUE_2 = cueFrame(WORDS, "清洗", 590);
const CUE_3 = cueFrame(WORDS, "剔除", 810);

const CARDS = [
  { title: "多期标签结构", formula: "y_t = ret(t → t+h)", desc: "预测未来 h 周收益，标签横跨多个时间点" },
  { title: "跨边界重叠", formula: "t + h > test_start", desc: "训练集末尾样本的收益结算跨进了测试集" },
  { title: "Purge 清洗操作", formula: "tr_end = t - horizon", desc: "把所有标签区间触碰测试集的训练样本剔除" },
  { title: "安全验收线", formula: "label_end <= te_start", desc: "确保测试起点前所有训练标签已彻底落袋" }
];

const CODE_LINES = [
  "horizon = 4   # 预测未来 4 周收益 (label_end = t + 4)",
  "def purged_split(dates, split_idx, test_len, horizon=4):",
  "    # 训练集末尾最后 horizon 期的标签跨入测试集，必须清洗剔除",
  "    tr_end = split_idx - horizon",
  "    tr_dates = dates[:tr_end]",
  "    te_dates = dates[split_idx : split_idx + test_len]",
  "    assert tr_end + horizon <= split_idx  # 零标签重叠",
  "    return tr_dates, te_dates",
  "tr, te = purged_split(all_dates, split_idx=104, test_len=26)"
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(9, 4 + activeIdx * 3);
  const accent = COLORS.emerald;
  return (
    <SceneLayout
      accent={accent}
      badge="03 / PURGE"
      title={<>Purge 清洗：<span style={{ color: COLORS.amber }}>剔除标签</span>{" "}<span style={{ color: COLORS.emerald }}>跨边界重叠</span></>}
      subtitle="多期持有期收益 · 结算日必须早于测试起点"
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
          title="03_purge.py"
          badge="python"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Purged Train: [0..99] (dropped 100..103) -> Test: [104..129]"]}
        />
      </div>
    </SceneLayout>
  );
};
