import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_ROLLING = cueFrame(WORDS, "第一类", 170);
const CUE_MINP = cueFrame(WORDS, "前几行", 430);
const CUE_EXPANDING = cueFrame(WORDS, "第二类", 540);
const CUE_EWM = cueFrame(WORDS, "第三类", 760);

const CODE_LINES = [
  "# 1. rolling：固定长度滑动窗口（加 min_periods 防前几行 NaN）",
  'df["ma5"]  = df["close"].rolling(window=5, min_periods=1).mean()',
  'df["vol5"] = df["close"].rolling(5).std()',
  'df["corr"] = df["a"].rolling(20).corr(df["b"])',
  "",
  "# 2. expanding：从起点不断累积的扩展窗口",
  'df["cum_max"]  = df["close"].expanding().max()',
  'df["cum_mean"] = df["close"].expanding().mean()',
  "",
  "# 3. ewm：指数加权移动窗口（近期权重高、远期指数衰减）",
  'df["ema10"] = df["close"].ewm(span=10, adjust=False).mean()',
];

const WINDOWS = [
  {
    tag: "rolling(window=5, min_periods=1)",
    title: "① 固定滑动窗口",
    desc: "像移动游标只看最近 W 期，支持均值 / 标准差 / 极值 / 相关性",
    bars: [0.2, 0.2, 1, 1, 1, 1, 1],
    cue: CUE_ROLLING,
    color: COLORS.cyan,
  },
  {
    tag: "expanding()",
    title: "② 累积扩展窗口",
    desc: "左端锁死在起点，右端不断拉长，适合历史新高与累计均值",
    bars: [1, 1, 1, 1, 1, 1, 1],
    cue: CUE_EXPANDING,
    color: COLORS.amber,
  },
  {
    tag: "ewm(span=10)",
    title: "③ 指数加权移动窗口",
    desc: "近期权重最高、远期按指数衰减，对最新趋势拐点最敏感",
    bars: [0.15, 0.22, 0.32, 0.45, 0.62, 0.8, 1],
    cue: CUE_EWM,
    color: COLORS.emerald,
  },
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();

  let visibleLines = 4;
  if (frame >= CUE_EXPANDING) visibleLines = 8;
  if (frame >= CUE_EWM) visibleLines = 11;

  let activeLines: number[] = [];
  if (frame >= CUE_EWM) activeLines = [10, 11];
  else if (frame >= CUE_EXPANDING) activeLines = [6, 7, 8];
  else if (frame >= CUE_MINP) activeLines = [2];
  else if (frame >= CUE_ROLLING) activeLines = [1, 2, 3, 4];

  const accent =
    frame >= CUE_EWM
      ? COLORS.emerald
      : frame >= CUE_EXPANDING
      ? COLORS.amber
      : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="02 / THREE WINDOWS"
      title={
        <>
          三类窗口：<span style={{ color: COLORS.cyan }}>rolling</span> ·{" "}
          <span style={{ color: COLORS.amber }}>expanding</span> ·{" "}
          <span style={{ color: COLORS.emerald }}>ewm</span>
        </>
      }
      subtitle="固定滑窗看近期 · 扩展窗看全局累积 · 指数加权对最新变化最敏感"
    >
      {/* Left Visual: 3 Window Cards with Weight Bars */}
      <div style={{ flex: 0.98, display: "flex", flexDirection: "column", gap: 16, justifyContent: "center" }}>
        {WINDOWS.map((w, idx) => {
          const active = frame >= w.cue;
          const nextCue = idx < WINDOWS.length - 1 ? WINDOWS[idx + 1].cue : 9999;
          const isCurrent = active && frame < nextCue;

          return (
            <div
              key={w.title}
              style={{
                borderRadius: 20,
                padding: "18px 22px",
                background: isCurrent ? `${w.color}1c` : COLORS.card,
                border: `2px solid ${isCurrent ? w.color : active ? `${w.color}66` : COLORS.cardBorder}`,
                opacity: active ? 1 : 0.42,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                boxShadow: isCurrent ? `0 16px 40px ${w.color}24` : "0 12px 30px rgba(0,0,0,0.4)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 900, color: w.color }}>
                  {w.title}
                </span>
                <span
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 15,
                    fontWeight: 900,
                    color: w.color,
                    padding: "4px 10px",
                    borderRadius: 8,
                    background: "#060b14",
                    border: `1px solid ${w.color}55`,
                  }}
                >
                  {w.tag}
                </span>
              </div>

              <div style={{ fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 600, color: COLORS.text }}>
                {w.desc}
              </div>

              {/* Static Weight Profile Bars */}
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 34, paddingTop: 4 }}>
                {w.bars.map((h, bi) => (
                  <div
                    key={bi}
                    style={{
                      flex: 1,
                      height: `${Math.round(h * 100)}%`,
                      borderRadius: 5,
                      background: h > 0.25 ? w.color : "rgba(148,163,184,0.22)",
                      opacity: h > 0.25 ? 0.35 + h * 0.65 : 0.5,
                    }}
                  />
                ))}
                <span style={{ fontFamily: MONO_FAMILY, fontSize: 14, fontWeight: 800, color: COLORS.muted, marginLeft: 4 }}>
                  t-6 → t
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.02, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="02_windows.py"
          badge={frame >= CUE_EWM ? "ewm()" : frame >= CUE_EXPANDING ? "expanding()" : "rolling()"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={
            frame >= CUE_EWM
              ? ["ewm(span=10) -> 近期权重高、远期指数衰减"]
              : frame >= CUE_EXPANDING
              ? ["expanding().max() -> 历史最高价一路累积"]
              : ["min_periods=1 -> 第 1 行起即可输出，无前置 NaN"]
          }
        />
      </div>
    </SceneLayout>
  );
};
