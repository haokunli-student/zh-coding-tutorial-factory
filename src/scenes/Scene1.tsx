import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_SAC = cueFrame(WORDS, "黄金流水线", 240);
const CUE_SPLIT = cueFrame(WORDS, "第一步", 350);
const CUE_APPLY = cueFrame(WORDS, "第二步", 540);
const CUE_COMBINE = cueFrame(WORDS, "第三步", 720);

const CODE_LINES = [
  "import pandas as pd",
  "",
  "df = pd.DataFrame({",
  '    "dept":  ["AI", "AI", "Fin", "Fin"],',
  '    "sales": [120,  180,  90,    150],',
  "})",
  "",
  "# 1. Split：按分组键拆成独立小组",
  'grp = df.groupby("dept")',
  "",
  "# 2. Apply + 3. Combine：组内独立统计并拼回新表",
  'grp["sales"].sum()',
];

const STAGES = [
  {
    step: "01",
    name: "Split · 拆分",
    desc: '按 dept 切成 ["AI"] 和 ["Fin"] 两个独立小组',
    detail: "AI: [120, 180]  |  Fin: [90, 150]",
    cue: CUE_SPLIT,
    color: COLORS.cyan,
  },
  {
    step: "02",
    name: "Apply · 组内计算",
    desc: "每组内部各自独立做 sum()，互不干扰",
    detail: "AI -> 300       |  Fin -> 240",
    cue: CUE_APPLY,
    color: COLORS.amber,
  },
  {
    step: "03",
    name: "Combine · 合并结果",
    desc: "自动把各组结果按分组键拼回一张新表",
    detail: "Series: {AI: 300, Fin: 240}",
    cue: CUE_COMBINE,
    color: COLORS.emerald,
  },
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();

  let visibleLines = 6;
  if (frame >= CUE_SPLIT) visibleLines = 9;
  if (frame >= CUE_APPLY) visibleLines = 12;

  let activeLines: number[] = [];
  if (frame >= CUE_COMBINE) activeLines = [11, 12];
  else if (frame >= CUE_APPLY) activeLines = [11, 12];
  else if (frame >= CUE_SPLIT) activeLines = [8, 9];
  else if (frame >= CUE_SAC) activeLines = [3, 4, 5, 6];

  const accent =
    frame >= CUE_COMBINE
      ? COLORS.emerald
      : frame >= CUE_APPLY
      ? COLORS.amber
      : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="01 / SPLIT-APPLY-COMBINE"
      title={
        <>
          groupby 底层逻辑：<span style={{ color: COLORS.cyan }}>Split</span> →{" "}
          <span style={{ color: COLORS.amber }}>Apply</span> →{" "}
          <span style={{ color: COLORS.emerald }}>Combine</span>
        </>
      }
      subtitle="拒绝把 groupby 当黑盒：拆小组 → 组内独立算 → 自动拼回新表"
    >
      {/* Left Visual: 3-Stage Pipeline */}
      <div style={{ flex: 1.02, display: "flex", flexDirection: "column", gap: 18, justifyContent: "center" }}>
        {STAGES.map((st, idx) => {
          const active = frame >= st.cue;
          const nextCue = idx < STAGES.length - 1 ? STAGES[idx + 1].cue : 9999;
          const isCurrent = active && frame < nextCue;

          return (
            <div
              key={st.step}
              style={{
                borderRadius: 20,
                padding: "20px 24px",
                background: isCurrent ? `${st.color}1c` : COLORS.card,
                border: `2px solid ${isCurrent ? st.color : active ? `${st.color}66` : COLORS.cardBorder}`,
                opacity: active ? 1 : 0.42,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                boxShadow: isCurrent ? `0 16px 40px ${st.color}24` : "0 12px 30px rgba(0,0,0,0.4)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: FONT_FAMILY, fontSize: 25, fontWeight: 900, color: st.color }}>
                  {st.name}
                </span>
                <span
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 18,
                    fontWeight: 900,
                    color: st.color,
                    padding: "4px 12px",
                    borderRadius: 10,
                    background: `${st.color}1f`,
                  }}
                >
                  STEP {st.step}
                </span>
              </div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 19, fontWeight: 600, color: COLORS.text }}>
                {st.desc}
              </div>
              <div
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 18,
                  fontWeight: 800,
                  color: active ? COLORS.text : COLORS.muted,
                  padding: "10px 16px",
                  borderRadius: 10,
                  background: "#060b14",
                  border: `1px solid ${st.color}44`,
                  whiteSpace: "pre",
                }}
              >
                {st.detail}
              </div>
            </div>
          );
        })}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 0.98, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="01_groupby_pipeline.py"
          badge="Split-Apply-Combine"
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={20}
          lineHeight={1.58}
          output={
            frame >= CUE_COMBINE
              ? ["dept", "AI     300", "Fin    240", "Name: sales, dtype: int64"]
              : frame >= CUE_SPLIT
              ? ["<DataFrameGroupBy: 2 groups (AI, Fin)>"]
              : undefined
          }
        />
      </div>
    </SceneLayout>
  );
};
