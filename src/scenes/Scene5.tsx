import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;

const CARDS = [
  {
    num: "01",
    title: "底层三步流",
    code: "Split → Apply → Combine",
    desc: "按分组键拆成独立小组 → 组内独立算 → 自动拼回新表",
    cue: cueFrame(WORDS, "底层逻辑", 60),
    color: COLORS.cyan,
  },
  {
    num: "02",
    title: "agg vs transform",
    code: "agg(压成1行)  vs  transform(行数不变)",
    desc: "出汇总报表用 agg · 组内去均值/标准化/占比用 transform",
    cue: cueFrame(WORDS, "核心对比", 210),
    color: COLORS.amber,
  },
  {
    num: "03",
    title: "排序变化与分箱",
    code: "rank / pct_change · cut(等宽) / qcut(等频)",
    desc: "组内排名与环比绝不串组 · 连续值离散化首选 cut / qcut",
    cue: cueFrame(WORDS, "组内排序", 460),
    color: COLORS.emerald,
  },
  {
    num: "04",
    title: "apply 性能铁律",
    code: "优先内置向量化 · 跨多列复杂逻辑才用 apply",
    desc: "避免在单列简单统计里套 lambda，轻松提速数十上百倍",
    cue: cueFrame(WORDS, "性能铁律", 680),
    color: COLORS.crimson,
  },
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <SceneLayout
      accent={COLORS.amber}
      badge="CHEAT SHEET"
      title="EP.03 一张图速查卡"
      subtitle="groupby 三步流、agg/transform/apply 对比与辅助分箱，写前扫一眼"
      contentTop={218}
      contentBottom={212}
    >
      {/* 2x2 Grid */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 22,
        }}
      >
        {CARDS.map((card, i) => {
          const active = frame >= card.cue;
          const nextCue = i < CARDS.length - 1 ? CARDS[i + 1].cue : 9999;
          const isCurrent = active && frame < nextCue;
          const pop = spring({
            frame: Math.max(0, frame - card.cue),
            fps,
            config: { damping: 16, stiffness: 180 },
          });
          const scale = active ? interpolate(pop, [0, 1], [0.96, 1.0]) : 0.98;

          return (
            <div
              key={card.num}
              style={{
                borderRadius: 24,
                background: isCurrent ? `${card.color}18` : COLORS.card,
                border: `2px solid ${isCurrent ? card.color : active ? `${card.color}66` : COLORS.cardBorder}`,
                padding: "24px 28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: active ? 1 : 0.38,
                transform: `scale(${scale})`,
                boxShadow: isCurrent ? `0 18px 44px ${card.color}25` : "0 14px 36px rgba(0,0,0,0.4)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: FONT_FAMILY, fontSize: 30, fontWeight: 900, color: COLORS.text }}>
                  {card.title}
                </span>
                <span
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 22,
                    fontWeight: 900,
                    color: card.color,
                    padding: "4px 12px",
                    borderRadius: 10,
                    background: `${card.color}1a`,
                  }}
                >
                  {card.num}
                </span>
              </div>

              <div
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 19,
                  fontWeight: 800,
                  color: card.color,
                  background: "#060b14",
                  border: `1.5px solid ${card.color}44`,
                  borderRadius: 14,
                  padding: "16px 20px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
              >
                {card.code}
              </div>

              <div style={{ fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: 600, color: COLORS.muted }}>
                {card.desc}
              </div>
            </div>
          );
        })}
      </div>
    </SceneLayout>
  );
};
