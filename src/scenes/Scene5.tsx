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
    title: "行情与相关性",
    code: 'groupby("ticker").pct_change() · pivot().corr()',
    desc: "先按标的日期排好序，隔离算日收益再一行出相关性矩阵",
    cue: cueFrame(WORDS, "行情面板", 70),
    color: COLORS.cyan,
  },
  {
    num: "02",
    title: "双维信号构造",
    code: "groupby(ticker) rolling/ewm · groupby(dt) rank",
    desc: "纵向看自身均线趋势 · 横向比全市场每日强弱百分位",
    cue: cueFrame(WORDS, "双维信号", 250),
    color: COLORS.violet,
  },
  {
    num: "03",
    title: "绩效三件套",
    code: "cumprod() · expanding().max() · std(ddof=1)",
    desc: "5 行向量化代码算出累计净值、最大回撤与年化夏普比率",
    cue: cueFrame(WORDS, "绩效三件套", 480),
    color: COLORS.emerald,
  },
  {
    num: "04",
    title: "回测生死线",
    code: "signal.shift(1) * ret  -  diff().abs() * fee",
    desc: "昨日信号次日吃收益防未来函数，扣换手费率检验实盘真金",
    cue: cueFrame(WORDS, "回测生死线", 720),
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
      title="EP.06 回测实战速查卡"
      subtitle="多标的行情分析与策略回测四步模板，写量化前扫一眼"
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
