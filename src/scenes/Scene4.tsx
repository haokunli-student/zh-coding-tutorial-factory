import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_0 = cueFrame(WORDS, "隔离期", 150);
const CUE_1 = cueFrame(WORDS, "特征自相关", 370);
const CUE_2 = cueFrame(WORDS, "冷却带", 590);
const CUE_3 = cueFrame(WORDS, "Purge", 810);

const CARDS = [
  { title: "隐性边界泄露", formula: "滚动特征跨期共享", desc: "20日动量/波动率在边界前后高度重合" },
  { title: "Embargo 隔离期", formula: "强制留白 embargo 期", desc: "在清洗之后再加一段冷却带，彻底拉开距离" },
  { title: "双锁分工对比", formula: "Purge vs Embargo", desc: "Purge 斩标签重叠，Embargo 断特征自相关" },
  { title: "组合边界公式", formula: "gap = horizon + embargo", desc: "训练终点与测试起点间留足总安全缓冲带" }
];

const CODE_LINES = [
  "def purged_embargo_wf(dates, min_tr=104, te_len=26,",
  "                      horizon=4, embargo=2):",
  "    gap = horizon + embargo   # 4周清洗 + 2周冷却隔离",
  "    t = min_tr + gap",
  "    while t + te_len <= len(dates):",
  "        tr = dates[: t - gap]        # Purge + Embargo",
  "        te = dates[t : t + te_len]   # 严格纯净测试集",
  "        yield tr, te",
  "        t += te_len"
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
      badge="04 / EMBARGO"
      title={<>Embargo 隔离：<span style={{ color: COLORS.amber }}>冷却隔离带</span>{" "}<span style={{ color: COLORS.emerald }}>切断特征自相关</span></>}
      subtitle="Purge 截标签重叠 · Embargo 断特征惯性"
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
          title="04_purged_embargo_cv.py"
          badge="python"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={[visibleLines]}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={["Train [0..103] | Gap [104..109] (4P+2E) | Test [110..135]"]}
        />
      </div>
    </SceneLayout>
  );
};
