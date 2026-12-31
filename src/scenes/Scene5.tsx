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
    title: "读表瘦身",
    code: "usecols · parse_dates · float32 / category",
    desc: "按需读列 + 自动解析时间，低基数转 category 立省七成内存",
    cue: cueFrame(WORDS, "读表瘦身", 60),
    color: COLORS.cyan,
  },
  {
    num: "02",
    title: "清洗防爆",
    code: "drop_duplicates · .loc · merge(validate=...)",
    desc: "去重删废行，单步 .loc 修异常值，左连接锁死 many_to_one",
    cue: cueFrame(WORDS, "清洗防爆", 260),
    color: COLORS.amber,
  },
  {
    num: "03",
    title: "构造特征",
    code: "sort_values → groupby + shift / rolling / transform",
    desc: "先按用户时间排好序，一口气造出历史滞后、滑窗与占比特征",
    cue: cueFrame(WORDS, "构造特征", 470),
    color: COLORS.emerald,
  },
  {
    num: "04",
    title: "工程规范",
    code: "shift(1).rolling() · .assign() / .pipe()",
    desc: "历史特征先 shift 防目标泄露，链式封装告别 df1/df2 面条代码",
    cue: cueFrame(WORDS, "工程规范", 680),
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
      title="EP.05 实战四步速查卡"
      subtitle="从脏数据到工业级模型特征表，拿到新项目直接套用"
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
                  fontSize: 18,
                  fontWeight: 800,
                  color: card.color,
                  background: "#060b14",
                  border: `1.5px solid ${card.color}44`,
                  borderRadius: 14,
                  padding: "16px 18px",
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
