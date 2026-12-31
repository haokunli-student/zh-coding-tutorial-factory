import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { CodeWindow } from "../components/CodeWindow";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_WARN = cueFrame(WORDS, "SettingWithCopyWarning", 119);
const CUE_GOOD_LOC = cueFrame(WORDS, "直接改原表", 667);
const CUE_GOOD_COPY = cueFrame(WORDS, "显式调", 946);

const CODE_LINES = [
  "# ❌ 链式索引：可能改到临时拷贝，原表不变！",
  'df[cond]["score"] = 100',
  "# SettingWithCopyWarning!",
  "",
  "# ✅ 规范 1：直接改原表 → 单步 .loc 原地赋值",
  'df.loc[cond, "score"] = 100',
  "",
  "# ✅ 规范 2：切出子表独立改 → 显式 .copy()",
  "sub = df[cond].copy()",
  'sub["score"] = 100',
];

export const Scene4SettingWithCopy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const headerY = interpolate(enter, [0, 1], [-18, 0]);

  const showGood = frame >= CUE_GOOD_LOC;
  const showCopy = frame >= CUE_GOOD_COPY;

  let visibleLines = 3;
  if (frame >= CUE_GOOD_LOC) visibleLines = 6;
  if (frame >= CUE_GOOD_COPY) visibleLines = 10;

  let activeLines: number[] = [];
  if (frame >= CUE_WARN && frame < CUE_GOOD_LOC) activeLines = [2, 3];
  else if (frame >= CUE_GOOD_LOC && frame < CUE_GOOD_COPY) activeLines = [5, 6];
  else if (frame >= CUE_GOOD_COPY) activeLines = [8, 9, 10];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={showGood ? COLORS.emerald : COLORS.crimson} />

      {/* Title Header */}
      <div
        style={{
          position: "absolute",
          top: 92,
          left: 72,
          right: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transform: `translateY(${headerY}px)`,
          opacity: enter,
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 44, fontWeight: 900, color: COLORS.text }}>
            经典大坑：<span style={{ color: COLORS.crimson }}>SettingWithCopyWarning</span>
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 600, color: COLORS.muted, marginTop: 6 }}>
            拒绝链式赋值，改原表用单步 .loc，拆子表先调 .copy()
          </div>
        </div>
        <div
          style={{
            fontFamily: MONO_FAMILY,
            fontSize: 20,
            fontWeight: 800,
            color: showGood ? COLORS.emerald : COLORS.crimson,
            padding: "8px 18px",
            borderRadius: 12,
            background: showGood ? "rgba(52,211,153,0.14)" : "rgba(244,63,94,0.14)",
            border: `1.5px solid ${showGood ? COLORS.emerald : COLORS.crimson}66`,
          }}
        >
          04 / SAFE ASSIGNMENT
        </div>
      </div>

      {/* Main Split */}
      <div
        style={{
          position: "absolute",
          top: 224,
          left: 72,
          right: 72,
          bottom: 185,
          display: "flex",
          gap: 38,
          alignItems: "stretch",
        }}
      >
        {/* Left: Bad vs Good Flow Cards */}
        <div style={{ flex: 1.0, display: "flex", flexDirection: "column", gap: 22, justifyContent: "center" }}>
          {/* Bad Card */}
          <div
            style={{
              borderRadius: 20,
              background: showGood ? "rgba(244,63,94,0.06)" : "rgba(244,63,94,0.12)",
              border: `2px solid ${showGood ? "rgba(244,63,94,0.3)" : COLORS.crimson}`,
              padding: "22px 26px",
              opacity: showGood ? 0.55 : 1,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.crimson }}>
                ❌ 链式索引（两次方括号）
              </span>
              <span
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 16,
                  fontWeight: 800,
                  color: COLORS.crimson,
                  padding: "4px 10px",
                  borderRadius: 8,
                  background: "rgba(244,63,94,0.18)",
                }}
              >
                WARNING
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "nowrap" }}>
              <div
                style={{
                  flex: 1,
                  padding: "12px 14px",
                  borderRadius: 12,
                  background: "#060b14",
                  border: "1px solid rgba(148,163,184,0.25)",
                  fontFamily: MONO_FAMILY,
                  fontSize: 18,
                  fontWeight: 800,
                  color: COLORS.text,
                  textAlign: "center",
                }}
              >
                1. df[cond]
              </div>
              <span style={{ color: COLORS.crimson, fontSize: 24, fontWeight: 900 }}>→</span>
              <div
                style={{
                  flex: 1,
                  padding: "12px 14px",
                  borderRadius: 12,
                  background: "rgba(244,63,94,0.18)",
                  border: `1.5px solid ${COLORS.crimson}`,
                  fontFamily: FONT_FAMILY,
                  fontSize: 18,
                  fontWeight: 800,
                  color: COLORS.crimson,
                  textAlign: "center",
                }}
              >
                临时拷贝
              </div>
              <span style={{ color: COLORS.crimson, fontSize: 24, fontWeight: 900 }}>→</span>
              <div
                style={{
                  flex: 1.15,
                  padding: "12px 14px",
                  borderRadius: 12,
                  background: "#060b14",
                  border: "1px solid rgba(244,63,94,0.4)",
                  fontFamily: FONT_FAMILY,
                  fontSize: 18,
                  fontWeight: 800,
                  color: COLORS.muted,
                  textAlign: "center",
                }}
              >
                原表纹丝不动！
              </div>
            </div>
          </div>

          {/* Good Card 1: .loc */}
          <div
            style={{
              borderRadius: 20,
              background: showGood && !showCopy ? "rgba(52,211,153,0.14)" : COLORS.card,
              border: `2px solid ${showGood && !showCopy ? COLORS.emerald : showGood ? "rgba(52,211,153,0.45)" : COLORS.cardBorder}`,
              padding: "22px 26px",
              opacity: showGood ? 1 : 0.4,
            }}
          >
            <div style={{ fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.emerald, marginBottom: 10 }}>
              ✅ 写法 1：直接改原表 → 单步 .loc 原地赋值
            </div>
            <div
              style={{
                fontFamily: MONO_FAMILY,
                fontSize: 21,
                fontWeight: 800,
                color: COLORS.text,
                padding: "10px 16px",
                borderRadius: 10,
                background: "#060b14",
                border: "1px solid rgba(52,211,153,0.35)",
              }}
            >
              df.<span style={{ color: COLORS.emerald }}>loc</span>[cond, "score"] = <span style={{ color: COLORS.amber }}>100</span>
            </div>
          </div>

          {/* Good Card 2: .copy() */}
          <div
            style={{
              borderRadius: 20,
              background: showCopy ? "rgba(56,189,248,0.14)" : COLORS.card,
              border: `2px solid ${showCopy ? COLORS.cyan : COLORS.cardBorder}`,
              padding: "22px 26px",
              opacity: showCopy ? 1 : 0.4,
            }}
          >
            <div style={{ fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.cyan, marginBottom: 10 }}>
              ✅ 写法 2：独立子表 → 显式 .copy() 断开联系
            </div>
            <div
              style={{
                fontFamily: MONO_FAMILY,
                fontSize: 21,
                fontWeight: 800,
                color: COLORS.text,
                padding: "10px 16px",
                borderRadius: 10,
                background: "#060b14",
                border: "1px solid rgba(56,189,248,0.35)",
              }}
            >
              sub = df[cond].<span style={{ color: COLORS.cyan }}>copy</span>()  # 独立内存，零警告
            </div>
          </div>
        </div>

        {/* Right CodeWindow */}
        <div style={{ flex: 1.0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <CodeWindow
            title="04_avoid_warning.py"
            badge={showGood ? "Safe Assignment" : "Warning Demo"}
            badgeColor={showGood ? COLORS.emerald : COLORS.crimson}
            lines={CODE_LINES}
            visibleLines={visibleLines}
            activeLines={activeLines}
            accentColor={showGood ? COLORS.emerald : COLORS.crimson}
            fontSize={21}
            lineHeight={1.62}
            output={
              showCopy
                ? ["OK! 原表与子表彻底隔离，零警告"]
                : showGood
                ? ["OK! 原表 df 已原地更新为 100"]
                : ["SettingWithCopyWarning: A value is trying to be set..."]
            }
          />
        </div>
      </div>
    </div>
  );
};
