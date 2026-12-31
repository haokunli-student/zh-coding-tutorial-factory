import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;

const CARDS = [
  {
    num: "01",
    title: "索引自动对齐",
    code: "s1.add(s2, fill_value=0)",
    desc: "直接相加缺失处补 NaN · 用 add + fill_value=0 干净补齐",
    cue: cueFrame(WORDS, "自动对齐", 85),
    color: COLORS.amber,
  },
  {
    num: "02",
    title: "多表合并双招",
    code: "pd.merge(how/on) · concat(axis=0/1)",
    desc: "按键连用 merge(left_on/right_on) · 堆叠用 concat + ignore_index",
    cue: cueFrame(WORDS, "多表合并", 230),
    color: COLORS.emerald,
  },
  {
    num: "03",
    title: "长宽表互转",
    code: "pivot_table(aggfunc)  ↔  pd.melt()",
    desc: "重复键必用 pivot_table 聚合 · 宽转长用 melt 固定 id_vars",
    cue: cueFrame(WORDS, "长宽表", 420),
    color: COLORS.cyan,
  },
  {
    num: "04",
    title: "防行数爆炸铁律",
    code: 'validate="one_to_one" / "many_to_one"',
    desc: "严防多对多笛卡尔积，键意外重复即抛 MergeError 拦停",
    cue: cueFrame(WORDS, "validate", 580),
    color: COLORS.crimson,
  },
];

export const Scene5CheatSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const headerY = interpolate(enter, [0, 1], [-18, 0]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={COLORS.amber} />

      <div
        style={{
          position: "absolute",
          top: 96,
          left: 72,
          right: 72,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          transform: `translateY(${headerY}px)`,
          opacity: enter,
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 48, fontWeight: 900, color: COLORS.text }}>
            EP.02 一张图速查卡
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 600, color: COLORS.muted, marginTop: 6 }}>
            索引对齐、多表合并与数据重塑，四大高频操作一键对照
          </div>
        </div>
        <div
          style={{
            fontFamily: MONO_FAMILY,
            fontSize: 20,
            fontWeight: 800,
            color: COLORS.amber,
            padding: "8px 18px",
            borderRadius: 12,
            background: "rgba(251,191,36,0.14)",
            border: "1.5px solid rgba(251,191,36,0.45)",
          }}
        >
          CHEAT SHEET
        </div>
      </div>

      {/* 2x2 Grid */}
      <div
        style={{
          position: "absolute",
          top: 218,
          left: 72,
          right: 72,
          bottom: 212,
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
                  fontSize: 21,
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
    </div>
  );
};
